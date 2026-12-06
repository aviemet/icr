class AddCountsTowardCoverageToServiceTypes < ActiveRecord::Migration[8.1]
  def change
    add_column :service_types, :counts_toward_coverage, :boolean, null: false, default: true
  end
end
