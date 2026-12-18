class AddFinalizedAtToIncidentReports < ActiveRecord::Migration[8.1]
  def change
    add_column :incident_reports, :finalized_at, :datetime
  end
end
