<?php

declare(strict_types=1);

require dirname(__DIR__) . '/src/bootstrap.php';

$db = database();
$db->beginTransaction();
try {
    // Serialize startup so the migration ledger and schema always agree.
    $db->exec('SELECT pg_advisory_xact_lock(781029310)');
    $db->exec('CREATE TABLE IF NOT EXISTS schema_migrations (
        name text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
    )');

    $applied = $db->query('SELECT name FROM schema_migrations')->fetchAll(PDO::FETCH_COLUMN);
    $record = $db->prepare('INSERT INTO schema_migrations (name) VALUES (?)');
    $directory = dirname(__DIR__) . '/database';

    $apply = static function (string $file) use ($db): void {
        $sql = file_get_contents($file);
        if ($sql === false || trim($sql) === '') {
            throw new RuntimeException("Unable to read SQL file: $file");
        }
        $db->exec($sql);
    };

    foreach (glob("$directory/migrations/*.sql") as $file) {
        $name = basename($file);
        if (!in_array($name, $applied, true)) {
            $apply($file);
            $record->execute([$name]);
        }
    }
    foreach (glob("$directory/seeds/*.sql") as $file) {
        $apply($file);
    }

    $db->commit();
    fwrite(STDOUT, "Database migrations and seeds complete.\n");
} catch (Throwable $error) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    throw $error;
}
