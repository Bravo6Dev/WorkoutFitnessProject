<?php

declare(strict_types=1);

namespace App\Models;

use PDO;
use PDOStatement;

abstract class Model
{
    public function __construct(protected readonly PDO $db)
    {
    }

    protected function query(string $sql, array $params = []): PDOStatement
    {
        $statement = $this->db->prepare($sql);
        $statement->execute($params);
        return $statement;
    }
}
