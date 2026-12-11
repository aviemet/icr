class CreateClientEmergencyPlans < ActiveRecord::Migration[8.0]
  def change
    create_table :client_emergency_plans, id: :uuid do |t|
      t.references :client, null: false, foreign_key: true, type: :uuid, index: { unique: true }
      t.integer :annual_review_month
      t.integer :quarterly_review_months, array: true, default: [], null: false
      t.date :reviewed_on

      t.boolean :ambulatory, null: true # rubocop:disable Rails/ThreeStateBooleanColumn
      t.boolean :verbal, null: true # rubocop:disable Rails/ThreeStateBooleanColumn
      t.boolean :can_provide_basic_first_aid, null: true # rubocop:disable Rails/ThreeStateBooleanColumn
      t.boolean :can_hear_fire_alarm, null: true # rubocop:disable Rails/ThreeStateBooleanColumn
      t.boolean :can_use_appliances_safely, null: true # rubocop:disable Rails/ThreeStateBooleanColumn
      t.boolean :can_access_911, null: true # rubocop:disable Rails/ThreeStateBooleanColumn
      t.boolean :can_access_emergency_number, null: true # rubocop:disable Rails/ThreeStateBooleanColumn
      t.boolean :adaptive_equipment_portable, null: true # rubocop:disable Rails/ThreeStateBooleanColumn
      t.boolean :end_of_life_paperwork_on_file, null: true # rubocop:disable Rails/ThreeStateBooleanColumn
      t.boolean :include_office_emergency_number, default: true, null: false

      t.text :adaptive_equipment_needs
      t.text :adaptive_equipment_portable_explain
      t.text :appliances_explain
      t.text :personal_care_needs
      t.text :physical_mental_health_info
      t.text :directions_to_home
      t.text :designated_meeting_place
      t.text :fire_extinguisher_location
      t.text :fire_extinguisher_tested_by
      t.text :home_log_location
      t.text :first_aid_supplies_location
      t.text :other_pertinent_info
      t.text :other_evacuation_info
      t.text :regional_center_contact_name
      t.text :regional_center_contact_phone
      t.text :household_safety_explain

      t.references :emergency_contact_1, type: :uuid, foreign_key: { to_table: :client_support_contacts, on_delete: :nullify }
      t.references :emergency_contact_2, type: :uuid, foreign_key: { to_table: :client_support_contacts, on_delete: :nullify }
      t.references :evacuation_contact_1, type: :uuid, foreign_key: { to_table: :client_support_contacts, on_delete: :nullify }
      t.references :evacuation_contact_2, type: :uuid, foreign_key: { to_table: :client_support_contacts, on_delete: :nullify }
      t.references :physician, type: :uuid, foreign_key: { to_table: :doctors, on_delete: :nullify }
      t.references :agency_contact_employee, type: :uuid, foreign_key: { to_table: :employees, on_delete: :nullify }

      t.timestamps
    end

    create_table :client_emergency_plan_responses, id: :uuid do |t|
      t.references :emergency_plan, null: false, foreign_key: { to_table: :client_emergency_plans }, type: :uuid
      t.integer :kind, null: false, default: 0
      t.string :label
      t.text :description
      t.integer :position, null: false, default: 0
      t.timestamps
    end

    add_index :client_emergency_plan_responses,
      [:emergency_plan_id, :kind],
      unique: true,
      where: "kind <> 3",
      name: "index_eap_responses_named_kind"
  end
end
