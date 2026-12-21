<?php

declare(strict_types=1);

namespace App\Services;

use App\Http\Validator;
use App\Models\StatsModel;
use DateTimeImmutable;

final class StatsService
{
    public function __construct(private readonly StatsModel $model)
    {
    }

    public function stats(int $owner, mixed $fromInput, mixed $toInput): array
    {
        $validator = new Validator();
        $from = $fromInput === null ? null : $validator->date($fromInput, 'from');
        $to = $toInput === null ? null : $validator->date($toInput, 'to');
        if ($from !== null && $to !== null && $from > $to) {
            $validator->reject('to', 'End date must be on or after the start date.');
        }
        $validator->throwIfInvalid();

        $totals = ['sessions' => 0, 'sets' => 0, 'reps' => 0, 'volume' => 0];
        $weeks = [];
        $progression = [];
        foreach ($this->model->aggregates($owner, $from, $to) as $row) {
            if ($row['exercise_id'] !== null) {
                $progression[] = $row;
            } elseif ($row['week_start'] !== null) {
                $weeks[$row['week_start']] = $row;
            } else {
                $totals = $row;
            }
        }

        $weekly = self::fillWeeks($weeks, $from ?? array_key_first($weeks), $to ?? date('Y-m-d'));
        return [
            'from' => $from,
            'to' => $to,
            'totals' => $totals,
            'weekly' => $weekly,
            'progression' => $progression,
        ];
    }

    public function records(int $owner): array
    {
        return $this->model->records($owner);
    }

    private static function fillWeeks(array $weeks, ?string $from, string $to): array
    {
        if ($from === null || $from > $to) {
            return [];
        }

        $first = (new DateTimeImmutable($from))->modify('monday this week');
        $last = (new DateTimeImmutable($to))->modify('monday this week');
        $weekly = [];
        for ($week = $first; $week <= $last; $week = $week->modify('+1 week')) {
            $date = $week->format('Y-m-d');
            $weekly[] = $weeks[$date] ?? ['week_start' => $date, 'sessions' => 0, 'volume' => 0];
        }
        return $weekly;
    }
}
