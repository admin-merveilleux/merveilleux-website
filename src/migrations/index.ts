import * as migration_20261229_155918_depart from './20261229_155918_depart';
import * as migration_20261230_000000_supprimer_anciennes_tables from './20261230_000000_supprimer_anciennes_tables';

export const migrations = [
  {
    up: migration_20261229_155918_depart.up,
    down: migration_20261229_155918_depart.down,
    name: '20261229_155918_depart'
  },
  {
    up: migration_20261230_000000_supprimer_anciennes_tables.up,
    down: migration_20261230_000000_supprimer_anciennes_tables.down,
    name: '20261230_000000_supprimer_anciennes_tables'
  },
];
