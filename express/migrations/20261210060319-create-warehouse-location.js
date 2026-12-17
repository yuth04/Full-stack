'use strict';
module.exports = {
  // The canonical WarehouseLocations table is created by the earlier
  // create-warehouse-locations migration. Keep this historical duplicate as
  // a no-op so a full migration run does not attempt to recreate the table.
  async up() {
    return undefined;
  },

  // This migration owns no schema objects, so rollback must not drop the table.
  async down() {
    return undefined;
  }
};
