class AddSirFieldsToIncidentReportsAndCompanies < ActiveRecord::Migration[8.0]
  def change
    change_table :incident_reports, bulk: true do |t|
      t.uuid :regional_center_id
      t.string :client_sex
      t.text :client_name
      t.text :client_dob
      t.text :client_uci
      t.text :client_address
      t.text :case_manager_name
      t.date :report_date
      t.string :incident_date_certainty
      t.string :incident_time_certainty
      t.text :regional_center_notified_person
      t.string :incident_types, array: true, default: [], null: false
      t.text :incident_type_other
      t.text :crime_type_other
      t.text :hospital_type_other
      t.text :other_type_specify
      t.date :last_fall_on
      t.text :medical_treatment
      t.text :treating_physician
      t.text :hospital_name
      t.string :perpetrator_relationship
      t.string :location_kind
      t.text :other_custodian_name
      t.text :other_custodian_address
      t.text :other_custodian_city_zip
      t.text :other_custodian_phone
      t.boolean :ccl_contacted, default: false, null: false
      t.date :ccl_contacted_on
      t.text :ccl_contact_name
      t.boolean :cps_contacted, default: false, null: false
      t.date :cps_contacted_on
      t.text :cps_contact_name
      t.boolean :parent_guardian_contacted, default: false, null: false
      t.date :parent_guardian_contacted_on
      t.text :parent_guardian_contact_name
      t.boolean :police_contacted, default: false, null: false
      t.date :police_contacted_on
      t.text :police_contact_name
      t.text :police_badge
      t.boolean :dhs_contacted, default: false, null: false
      t.date :dhs_contacted_on
      t.text :dhs_contact_name
      t.boolean :aps_contacted, default: false, null: false
      t.date :aps_contacted_on
      t.text :aps_contact_name
      t.boolean :ltco_contacted, default: false, null: false
      t.date :ltco_contacted_on
      t.text :ltco_contact_name
      t.boolean :other_agency_contacted, default: false, null: false
      t.text :other_agency_label
      t.date :other_agency_contacted_on
      t.text :other_agency_contact_name
      t.text :individual_priority
      t.text :immediate_action
      t.text :prevention_plan
      t.text :witnesses
      t.text :optional_comments
      t.text :reporting_person_name
      t.text :reporting_person_phone
      t.text :signature_text
      t.date :signed_on
    end

    add_index :incident_reports, :regional_center_id
    add_foreign_key :incident_reports, :regional_centers

    change_table :companies, bulk: true do |t|
      t.string :vendor_number
      t.string :vendor_type
      t.boolean :vendor_licensed, default: false, null: false
      t.string :sir_template_override_code
      t.string :sir_template_override_revision
    end
  end
end
