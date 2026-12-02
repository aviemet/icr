class WidenPhiColumns < ActiveRecord::Migration[8.1]
  def up
    change_column :clients, :medi_cal_number, :text
    change_column :clients, :uci_number, :text
    change_column :identifications, :number, :text
    change_column :identifications, :extra_fields, :text
    change_column :client_diagnoses, :name, :text
    change_column :client_diagnoses, :code, :text
    change_column :client_allergies, :name, :text
    change_column :client_allergies, :reaction, :text
    change_column :client_hospital_visits, :reason, :text
    change_column :incident_reports, :location, :text
    change_column :people, :dob, :text
  end

  def down
    change_column :people, :dob, :date, using: "dob::date"
    change_column :incident_reports, :location, :string
    change_column :client_hospital_visits, :reason, :string
    change_column :client_allergies, :reaction, :string
    change_column :client_allergies, :name, :string, null: false
    change_column :client_diagnoses, :code, :string
    change_column :client_diagnoses, :name, :string, null: false
    change_column :identifications, :extra_fields, :jsonb, using: "extra_fields::jsonb"
    change_column :identifications, :number, :string
    change_column :clients, :uci_number, :string
    change_column :clients, :medi_cal_number, :string
  end
end
