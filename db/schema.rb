# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_24_020000) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"
  enable_extension "pg_trgm"
  enable_extension "pgcrypto"
  enable_extension "unaccent"
  enable_extension "uuid-ossp"

  create_table "active_storage_attachments", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.string "record_type", null: false
    t.uuid "record_id", null: false
    t.uuid "blob_id", null: false
    t.datetime "created_at", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "key", null: false
    t.string "filename", null: false
    t.string "content_type"
    t.text "metadata"
    t.string "service_name", null: false
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.datetime "created_at", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "activities", id: :serial, force: :cascade do |t|
    t.string "trackable_type"
    t.integer "trackable_id"
    t.string "owner_type"
    t.integer "owner_id"
    t.string "key"
    t.jsonb "parameters", default: {}
    t.string "recipient_type"
    t.integer "recipient_id"
    t.datetime "created_at", precision: nil, null: false
    t.datetime "updated_at", precision: nil, null: false
    t.index ["owner_id", "owner_type"], name: "index_activities_on_owner_id_and_owner_type"
    t.index ["owner_type", "owner_id"], name: "index_activities_on_owner_type_and_owner_id"
    t.index ["recipient_id", "recipient_type"], name: "index_activities_on_recipient_id_and_recipient_type"
    t.index ["recipient_type", "recipient_id"], name: "index_activities_on_recipient_type_and_recipient_id"
    t.index ["trackable_id", "trackable_type"], name: "index_activities_on_trackable_id_and_trackable_type"
    t.index ["trackable_type", "trackable_id"], name: "index_activities_on_trackable_type_and_trackable_id"
  end

  create_table "addresses", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name"
    t.string "address", null: false
    t.string "address_2"
    t.string "city"
    t.string "region"
    t.integer "country"
    t.string "postal"
    t.text "notes"
    t.decimal "latitude", precision: 10, scale: 7
    t.decimal "longitude", precision: 10, scale: 7
    t.datetime "geocoded_at"
    t.uuid "category_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.uuid "contact_id"
    t.index ["category_id"], name: "index_addresses_on_category_id"
    t.index ["contact_id"], name: "index_addresses_on_contact_id"
  end

  create_table "authentication_events", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.uuid "user_session_id"
    t.string "event", null: false
    t.string "ip"
    t.string "user_agent"
    t.jsonb "metadata", default: {}, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["event"], name: "index_authentication_events_on_event"
    t.index ["user_id", "created_at"], name: "index_authentication_events_on_user_id_and_created_at"
    t.index ["user_id"], name: "index_authentication_events_on_user_id"
    t.index ["user_session_id"], name: "index_authentication_events_on_user_session_id"
  end

  create_table "calendar_customizations", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "customizer_type", null: false
    t.uuid "customizer_id", null: false
    t.jsonb "color_mappings", default: {}, null: false
    t.boolean "custom_attendant_colors", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["color_mappings"], name: "index_calendar_customizations_on_color_mappings", using: :gin
    t.index ["customizer_type", "customizer_id"], name: "index_calendar_customizations_on_customizer"
  end

  create_table "calendar_event_exceptions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "calendar_event_id", null: false
    t.datetime "rescheduled", precision: nil
    t.datetime "cancelled", precision: nil
    t.datetime "starts_at"
    t.datetime "ends_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["calendar_event_id"], name: "index_calendar_event_exceptions_on_calendar_event_id"
  end

  create_table "calendar_events", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name"
    t.datetime "starts_at"
    t.datetime "ends_at"
    t.boolean "all_day", default: false, null: false
    t.text "notes"
    t.uuid "parent_id"
    t.uuid "category_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["category_id"], name: "index_calendar_events_on_category_id"
    t.index ["parent_id"], name: "index_calendar_events_on_parent_id"
    t.index ["starts_at", "ends_at"], name: "index_calendar_events_on_starts_at_and_ends_at"
  end

  create_table "calendar_recurring_patterns", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.integer "recurring_type", null: false
    t.integer "offset", default: 1, null: false
    t.integer "max_occurrences"
    t.date "end_date"
    t.integer "day_of_week"
    t.integer "week_of_month"
    t.integer "day_of_month"
    t.integer "month_of_year"
    t.uuid "calendar_event_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["calendar_event_id"], name: "index_calendar_recurring_patterns_on_calendar_event_id"
  end

  create_table "categories", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.text "description"
    t.string "categorizable_type", null: false
    t.boolean "system", default: false, null: false
    t.boolean "counts_toward_coverage", default: false, null: false
    t.boolean "active", default: true, null: false
    t.string "slug", null: false
    t.uuid "parent_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_categories_on_active"
    t.index ["name", "categorizable_type"], name: "index_categories_on_name_and_categorizable_type", unique: true
    t.index ["parent_id"], name: "index_categories_on_parent_id"
    t.index ["slug"], name: "index_categories_on_slug", unique: true
  end

  create_table "client_allergies", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.text "name", null: false
    t.integer "severity", default: 0, null: false
    t.text "reaction"
    t.text "notes"
    t.boolean "active", default: true, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_client_allergies_on_client_id"
  end

  create_table "client_appointments", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.uuid "doctor_id"
    t.uuid "incident_report_id"
    t.datetime "appointment_at", null: false
    t.string "location"
    t.string "specialty"
    t.integer "status", default: 0, null: false
    t.date "follow_up_on"
    t.text "staff_reason"
    t.text "staff_questions"
    t.text "staff_observations"
    t.text "staff_accompanied_by"
    t.text "clinician_findings"
    t.text "clinician_recommendations"
    t.text "medication_changes"
    t.text "follow_up_instructions"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id", "appointment_at"], name: "index_client_appointments_on_client_id_and_appointment_at"
    t.index ["client_id"], name: "index_client_appointments_on_client_id"
    t.index ["doctor_id"], name: "index_client_appointments_on_doctor_id"
    t.index ["incident_report_id"], name: "index_client_appointments_on_incident_report_id"
  end

  create_table "client_diagnoses", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.uuid "doctor_id"
    t.text "name", null: false
    t.text "code"
    t.date "diagnosed_on"
    t.text "notes"
    t.boolean "active", default: true, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_client_diagnoses_on_client_id"
    t.index ["doctor_id"], name: "index_client_diagnoses_on_doctor_id"
  end

  create_table "client_emergency_plan_responses", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "emergency_plan_id", null: false
    t.integer "kind", default: 0, null: false
    t.string "label"
    t.text "description"
    t.integer "position", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["emergency_plan_id", "kind"], name: "index_eap_responses_named_kind", unique: true, where: "(kind <> 3)"
    t.index ["emergency_plan_id"], name: "index_client_emergency_plan_responses_on_emergency_plan_id"
  end

  create_table "client_emergency_plans", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.integer "annual_review_month"
    t.integer "quarterly_review_months", default: [], null: false, array: true
    t.date "reviewed_on"
    t.boolean "ambulatory"
    t.boolean "verbal"
    t.boolean "can_provide_basic_first_aid"
    t.boolean "can_hear_fire_alarm"
    t.boolean "can_use_appliances_safely"
    t.boolean "can_access_911"
    t.boolean "can_access_emergency_number"
    t.boolean "adaptive_equipment_portable"
    t.boolean "end_of_life_paperwork_on_file"
    t.boolean "include_office_emergency_number", default: true, null: false
    t.text "adaptive_equipment_needs"
    t.text "adaptive_equipment_portable_explain"
    t.text "appliances_explain"
    t.text "personal_care_needs"
    t.text "physical_mental_health_info"
    t.text "directions_to_home"
    t.text "designated_meeting_place"
    t.text "fire_extinguisher_location"
    t.text "fire_extinguisher_tested_by"
    t.text "home_log_location"
    t.text "first_aid_supplies_location"
    t.text "other_pertinent_info"
    t.text "other_evacuation_info"
    t.text "regional_center_contact_name"
    t.text "regional_center_contact_phone"
    t.text "household_safety_explain"
    t.uuid "emergency_contact_1_id"
    t.uuid "emergency_contact_2_id"
    t.uuid "evacuation_contact_1_id"
    t.uuid "evacuation_contact_2_id"
    t.uuid "physician_id"
    t.uuid "agency_contact_employee_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["agency_contact_employee_id"], name: "index_client_emergency_plans_on_agency_contact_employee_id"
    t.index ["client_id"], name: "index_client_emergency_plans_on_client_id", unique: true
    t.index ["emergency_contact_1_id"], name: "index_client_emergency_plans_on_emergency_contact_1_id"
    t.index ["emergency_contact_2_id"], name: "index_client_emergency_plans_on_emergency_contact_2_id"
    t.index ["evacuation_contact_1_id"], name: "index_client_emergency_plans_on_evacuation_contact_1_id"
    t.index ["evacuation_contact_2_id"], name: "index_client_emergency_plans_on_evacuation_contact_2_id"
    t.index ["physician_id"], name: "index_client_emergency_plans_on_physician_id"
  end

  create_table "client_enrollments", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.uuid "vendor_id", null: false
    t.date "starts_on", null: false
    t.date "ends_on"
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id", "vendor_id", "starts_on"], name: "idx_on_client_id_vendor_id_starts_on_6390a83a5d"
    t.index ["client_id"], name: "index_client_enrollments_on_client_id"
    t.index ["vendor_id"], name: "index_client_enrollments_on_vendor_id"
  end

  create_table "client_health_passport_adls", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "health_passport_id", null: false
    t.string "activity", null: false
    t.string "assistance_level"
    t.text "equipment"
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["health_passport_id", "activity"], name: "index_client_health_passport_adls_on_passport_and_activity", unique: true
    t.index ["health_passport_id"], name: "index_client_health_passport_adls_on_health_passport_id"
  end

  create_table "client_health_passports", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.text "adls"
    t.text "adaptive_supports"
    t.text "behavior_supports"
    t.text "routines"
    t.text "risk_flags"
    t.text "distress_signs"
    t.date "reviewed_on"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_client_health_passports_on_client_id", unique: true
  end

  create_table "client_hospital_visits", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.uuid "doctor_id"
    t.uuid "incident_report_id"
    t.string "hospital_name", null: false
    t.datetime "admitted_at"
    t.datetime "discharged_at"
    t.text "reason"
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_client_hospital_visits_on_client_id"
    t.index ["doctor_id"], name: "index_client_hospital_visits_on_doctor_id"
    t.index ["incident_report_id"], name: "index_client_hospital_visits_on_incident_report_id"
  end

  create_table "client_isp_objectives", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_isp_id", null: false
    t.string "title", null: false
    t.string "category"
    t.integer "status", default: 0, null: false
    t.date "target_date"
    t.integer "position", default: 0, null: false
    t.text "description"
    t.text "progress_notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_isp_id"], name: "index_client_isp_objectives_on_client_isp_id"
  end

  create_table "client_isp_reviews", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_isp_id", null: false
    t.date "reviewed_on", null: false
    t.string "quarter_label"
    t.integer "status", default: 0, null: false
    t.date "next_review_on"
    t.text "summary"
    t.text "attendees"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_isp_id"], name: "index_client_isp_reviews_on_client_isp_id"
  end

  create_table "client_isps", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.uuid "isp_template_id"
    t.string "title", null: false
    t.integer "status", default: 0, null: false
    t.date "starts_on"
    t.date "ends_on"
    t.integer "review_cadence", default: 0, null: false
    t.date "next_review_on"
    t.text "person_centered_summary"
    t.text "strengths_and_preferences"
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id", "status"], name: "index_client_isps_on_client_id_and_status"
    t.index ["client_id"], name: "index_client_isps_on_client_id"
    t.index ["isp_template_id"], name: "index_client_isps_on_isp_template_id"
  end

  create_table "client_links", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.string "title", null: false
    t.string "url", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_client_links_on_client_id"
  end

  create_table "client_matching_taggings", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.uuid "matching_tag_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id", "matching_tag_id"], name: "idx_on_client_id_matching_tag_id_9e12e303b9", unique: true
    t.index ["client_id"], name: "index_client_matching_taggings_on_client_id"
    t.index ["matching_tag_id"], name: "index_client_matching_taggings_on_matching_tag_id"
  end

  create_table "client_service_logs", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.integer "log_type", default: 0, null: false
    t.date "occurred_on", null: false
    t.string "title", null: false
    t.integer "status", default: 0, null: false
    t.date "follow_up_on"
    t.text "summary"
    t.text "action_items"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id", "log_type"], name: "index_client_service_logs_on_client_id_and_log_type"
    t.index ["client_id", "occurred_on"], name: "index_client_service_logs_on_client_id_and_occurred_on"
    t.index ["client_id"], name: "index_client_service_logs_on_client_id"
  end

  create_table "client_sop_guides", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.date "reviewed_on"
    t.text "routines"
    t.text "transfers"
    t.text "devices"
    t.text "emergency_packs"
    t.text "additional_notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_client_sop_guides_on_client_id", unique: true
  end

  create_table "client_support_contacts", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.uuid "person_id", null: false
    t.integer "relationship", default: 0, null: false
    t.integer "priority", default: 1, null: false
    t.boolean "is_emergency", default: false, null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_client_support_contacts_on_client_id"
    t.index ["person_id"], name: "index_client_support_contacts_on_person_id"
  end

  create_table "clients", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "person_id", null: false
    t.date "active_at"
    t.date "inactive_at"
    t.string "number"
    t.string "color"
    t.string "slug", null: false
    t.text "uci_number"
    t.uuid "regional_center_id"
    t.string "referred_by_other"
    t.text "medi_cal_number"
    t.date "ipp_starts_on"
    t.date "ipp_ends_on"
    t.date "ipp_review_on"
    t.string "preferred_hospital"
    t.string "preferred_language"
    t.text "communication_notes"
    t.decimal "ihss_authorized_hours", precision: 8, scale: 2
    t.decimal "ihss_share_of_cost", precision: 10, scale: 2
    t.text "ihss_notes"
    t.boolean "requires_24_hour_coverage", default: true, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["person_id"], name: "index_clients_on_person_id"
    t.index ["regional_center_id"], name: "index_clients_on_regional_center_id"
    t.index ["slug"], name: "index_clients_on_slug", unique: true
  end

  create_table "clients_attendants", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "attendant_id", null: false
    t.uuid "client_id", null: false
    t.integer "role", default: 0, null: false
    t.datetime "starts_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["attendant_id", "client_id"], name: "index_clients_attendants_unique_relationship", unique: true
    t.index ["attendant_id"], name: "index_clients_attendants_on_attendant_id"
    t.index ["client_id"], name: "index_clients_attendants_on_client_id"
  end

  create_table "clients_managers", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "manager_id", null: false
    t.uuid "client_id", null: false
    t.datetime "starts_at", null: false
    t.datetime "ends_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_clients_managers_on_client_id"
    t.index ["client_id"], name: "index_clients_managers_one_active_per_client", unique: true, where: "(ends_at IS NULL)"
    t.index ["manager_id", "client_id"], name: "index_clients_managers_unique_relationship", unique: true, where: "(ends_at IS NULL)"
    t.index ["manager_id"], name: "index_clients_managers_on_manager_id"
  end

  create_table "clients_trainings", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.uuid "training_id", null: false
    t.boolean "required", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id", "training_id"], name: "index_clients_trainings_on_client_id_and_training_id", unique: true
    t.index ["client_id"], name: "index_clients_trainings_on_client_id"
    t.index ["training_id"], name: "index_clients_trainings_on_training_id"
  end

  create_table "clock_entries", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "shift_id", null: false
    t.uuid "employee_id", null: false
    t.datetime "clocked_in_at"
    t.datetime "clock_in_recorded_at"
    t.decimal "clock_in_lat", precision: 10, scale: 7
    t.decimal "clock_in_lng", precision: 10, scale: 7
    t.decimal "clock_in_accuracy_m", precision: 10, scale: 2
    t.decimal "clock_in_distance_m", precision: 10, scale: 2
    t.string "clock_in_source", default: "gps", null: false
    t.string "clock_in_geofence_status", default: "unavailable", null: false
    t.datetime "clocked_out_at"
    t.datetime "clock_out_recorded_at"
    t.decimal "clock_out_lat", precision: 10, scale: 7
    t.decimal "clock_out_lng", precision: 10, scale: 7
    t.decimal "clock_out_accuracy_m", precision: 10, scale: 2
    t.decimal "clock_out_distance_m", precision: 10, scale: 2
    t.string "clock_out_source"
    t.string "clock_out_geofence_status"
    t.string "status", default: "clocked_in", null: false
    t.integer "variance_minutes"
    t.text "employee_note"
    t.string "revision_reason_code"
    t.datetime "reconciled_starts_at"
    t.datetime "reconciled_ends_at"
    t.datetime "verified_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id", "clocked_in_at"], name: "index_clock_entries_on_employee_id_and_clocked_in_at"
    t.index ["employee_id"], name: "index_clock_entries_on_employee_id"
    t.index ["employee_id"], name: "index_clock_entries_on_open_employee_id", unique: true, where: "((status)::text = 'clocked_in'::text)"
    t.index ["shift_id"], name: "index_clock_entries_on_shift_id", unique: true
    t.index ["status"], name: "index_clock_entries_on_status"
  end

  create_table "companies", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.uuid "regional_center_id"
    t.string "vendor_number"
    t.string "vendor_type"
    t.boolean "vendor_licensed", default: false, null: false
    t.string "sir_template_override_code"
    t.string "sir_template_override_revision"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["regional_center_id"], name: "index_companies_on_regional_center_id"
  end

  create_table "compliance_corrective_actions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "form_submission_id", null: false
    t.uuid "incident_report_id"
    t.text "description", null: false
    t.text "root_cause"
    t.text "remedy"
    t.date "due_on"
    t.datetime "closed_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["closed_at"], name: "index_compliance_corrective_actions_on_closed_at"
    t.index ["form_submission_id"], name: "index_compliance_corrective_actions_on_form_submission_id"
    t.index ["incident_report_id"], name: "index_compliance_corrective_actions_on_incident_report_id"
  end

  create_table "compliance_form_answers", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "form_submission_id", null: false
    t.uuid "form_item_id", null: false
    t.integer "check_value"
    t.text "text_value"
    t.date "date_value"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["form_item_id"], name: "index_compliance_form_answers_on_form_item_id"
    t.index ["form_submission_id", "form_item_id"], name: "index_compliance_form_answers_on_submission_and_item", unique: true
    t.index ["form_submission_id"], name: "index_compliance_form_answers_on_form_submission_id"
  end

  create_table "compliance_form_items", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "form_section_id", null: false
    t.string "key", null: false
    t.string "label", null: false
    t.integer "kind", default: 0, null: false
    t.integer "position", default: 0, null: false
    t.boolean "required", default: true, null: false
    t.string "show_when"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["form_section_id", "key"], name: "index_compliance_form_items_on_form_section_id_and_key", unique: true
    t.index ["form_section_id", "position"], name: "index_compliance_form_items_on_form_section_id_and_position"
    t.index ["form_section_id"], name: "index_compliance_form_items_on_form_section_id"
  end

  create_table "compliance_form_sections", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "form_template_id", null: false
    t.string "name", null: false
    t.string "key", null: false
    t.integer "position", default: 0, null: false
    t.string "show_when"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["form_template_id", "key"], name: "index_compliance_form_sections_on_form_template_id_and_key", unique: true
    t.index ["form_template_id", "position"], name: "idx_on_form_template_id_position_4ed1c1dca9"
    t.index ["form_template_id"], name: "index_compliance_form_sections_on_form_template_id"
  end

  create_table "compliance_form_submissions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "form_template_id", null: false
    t.uuid "household_id"
    t.uuid "client_id"
    t.uuid "conducted_by_id"
    t.date "inspected_on"
    t.date "due_on"
    t.integer "status", default: 0, null: false
    t.integer "started_via", default: 0, null: false
    t.integer "template_version", default: 1, null: false
    t.datetime "submitted_at"
    t.datetime "closed_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_compliance_form_submissions_on_client_id"
    t.index ["conducted_by_id"], name: "index_compliance_form_submissions_on_conducted_by_id"
    t.index ["due_on"], name: "index_compliance_form_submissions_on_due_on"
    t.index ["form_template_id", "client_id", "status"], name: "idx_on_form_template_id_client_id_status_362b89fc42"
    t.index ["form_template_id", "household_id", "status"], name: "idx_on_form_template_id_household_id_status_cf1550f51b"
    t.index ["form_template_id"], name: "index_compliance_form_submissions_on_form_template_id"
    t.index ["household_id"], name: "index_compliance_form_submissions_on_household_id"
    t.index ["status"], name: "index_compliance_form_submissions_on_status"
  end

  create_table "compliance_form_templates", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.string "slug", null: false
    t.text "description"
    t.integer "form_version", default: 1, null: false
    t.integer "cadence", default: 0, null: false
    t.integer "subject_type", default: 0, null: false
    t.boolean "active", default: true, null: false
    t.boolean "system", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_compliance_form_templates_on_active"
    t.index ["slug"], name: "index_compliance_form_templates_on_slug", unique: true
  end

  create_table "contacts", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.text "notes"
    t.string "contactable_type", null: false
    t.uuid "contactable_id", null: false
    t.uuid "primary_address_id"
    t.uuid "primary_email_id"
    t.uuid "primary_phone_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["contactable_type", "contactable_id"], name: "index_contacts_on_contactable"
    t.index ["primary_address_id"], name: "index_contacts_on_primary_address_id"
    t.index ["primary_email_id"], name: "index_contacts_on_primary_email_id"
    t.index ["primary_phone_id"], name: "index_contacts_on_primary_phone_id"
  end

  create_table "departments", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.text "description"
    t.string "slug", null: false
    t.integer "position", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["position"], name: "index_departments_on_position"
    t.index ["slug"], name: "index_departments_on_slug", unique: true
  end

  create_table "devise_invitations", force: :cascade do |t|
    t.string "invitation_token"
    t.datetime "invitation_created_at"
    t.datetime "invitation_sent_at"
    t.datetime "invitation_accepted_at"
    t.datetime "superseded_at"
    t.string "superseded_reason"
    t.datetime "revoked_at"
    t.datetime "resource_created_at"
    t.json "invite_key", default: {}, null: false
    t.string "invite_key_digest", null: false
    t.string "invitable_type"
    t.uuid "invitable_id"
    t.string "invited_by_type"
    t.uuid "invited_by_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["invitable_type", "invitable_id"], name: "index_devise_invitations_on_invitable"
    t.index ["invitable_type", "invite_key_digest"], name: "index_devise_invitations_on_type_and_invite_key"
    t.index ["invitation_token"], name: "index_devise_invitations_on_invitation_token", unique: true
    t.index ["invited_by_type", "invited_by_id"], name: "index_devise_invitations_on_invited_by"
  end

  create_table "doctors", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "person_id", null: false
    t.string "specialty"
    t.string "npi"
    t.string "practice_name"
    t.text "notes"
    t.string "slug", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["person_id"], name: "index_doctors_on_person_id"
    t.index ["slug"], name: "index_doctors_on_slug", unique: true
  end

  create_table "doctors_clients", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "doctor_id", null: false
    t.uuid "client_id", null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_doctors_clients_on_client_id"
    t.index ["doctor_id", "client_id"], name: "index_doctors_clients_on_doctor_and_client", unique: true
    t.index ["doctor_id"], name: "index_doctors_clients_on_doctor_id"
  end

  create_table "document_versions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "document_id", null: false
    t.integer "version_number", null: false
    t.uuid "uploaded_by_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["document_id", "version_number"], name: "index_document_versions_on_document_id_and_version_number", unique: true
    t.index ["document_id"], name: "index_document_versions_on_document_id"
    t.index ["uploaded_by_id"], name: "index_document_versions_on_uploaded_by_id"
  end

  create_table "documents", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "documentable_type", null: false
    t.uuid "documentable_id", null: false
    t.uuid "category_id", null: false
    t.string "title", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["category_id"], name: "index_documents_on_category_id"
    t.index ["documentable_type", "documentable_id"], name: "index_documents_on_documentable"
  end

  create_table "dosages", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.decimal "amount"
    t.integer "amount_unit"
    t.decimal "freq_amount"
    t.integer "freq_period"
    t.integer "administration_method"
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "emails", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name"
    t.string "email", null: false
    t.text "notes"
    t.uuid "category_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.uuid "contact_id"
    t.index ["category_id"], name: "index_emails_on_category_id"
    t.index ["contact_id"], name: "index_emails_on_contact_id"
  end

  create_table "employee_application_outcomes", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.text "reason", null: false
    t.datetime "recorded_at", null: false
    t.datetime "superseded_at"
    t.uuid "recorded_by_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_employee_application_outcomes_current_per_employee", unique: true, where: "(superseded_at IS NULL)"
    t.index ["employee_id"], name: "index_employee_application_outcomes_on_employee_id"
    t.index ["recorded_by_id"], name: "index_employee_application_outcomes_on_recorded_by_id"
  end

  create_table "employee_clearances", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.integer "clearance_type", default: 0, null: false
    t.integer "status", default: 0, null: false
    t.date "cleared_on"
    t.date "expires_on"
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_employee_clearances_on_employee_id"
  end

  create_table "employee_credentials", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.string "name", null: false
    t.integer "credential_type", default: 0, null: false
    t.string "number"
    t.date "issued_on"
    t.date "expires_on"
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_employee_credentials_on_employee_id"
  end

  create_table "employee_emergency_contacts", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.uuid "person_id", null: false
    t.string "relationship"
    t.integer "priority", default: 1, null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_employee_emergency_contacts_on_employee_id"
    t.index ["person_id"], name: "index_employee_emergency_contacts_on_person_id"
  end

  create_table "employee_matching_taggings", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.uuid "matching_tag_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id", "matching_tag_id"], name: "idx_on_employee_id_matching_tag_id_6d43561a1d", unique: true
    t.index ["employee_id"], name: "index_employee_matching_taggings_on_employee_id"
    t.index ["matching_tag_id"], name: "index_employee_matching_taggings_on_matching_tag_id"
  end

  create_table "employee_offers", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.uuid "job_title_id", null: false
    t.date "proposed_start_on"
    t.string "employee_number"
    t.integer "status", default: 0, null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id", "status"], name: "index_employee_offers_on_employee_id_and_status"
    t.index ["employee_id"], name: "index_employee_offers_on_employee_id"
    t.index ["job_title_id"], name: "index_employee_offers_on_job_title_id"
  end

  create_table "employee_pipeline_stages", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.string "slug", null: false
    t.integer "position", default: 0, null: false
    t.boolean "active", default: true, null: false
    t.boolean "system", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_employee_pipeline_stages_on_active"
    t.index ["name"], name: "index_employee_pipeline_stages_on_name", unique: true
    t.index ["position"], name: "index_employee_pipeline_stages_on_position"
    t.index ["slug"], name: "index_employee_pipeline_stages_on_slug", unique: true
  end

  create_table "employee_references", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.uuid "person_id", null: false
    t.string "relationship"
    t.text "notes"
    t.integer "priority", default: 1, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_employee_references_on_employee_id"
    t.index ["person_id"], name: "index_employee_references_on_person_id"
  end

  create_table "employees", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "person_id", null: false
    t.date "active_at"
    t.datetime "inactive_at"
    t.string "number"
    t.string "color"
    t.integer "status"
    t.boolean "eligible_for_hire", default: true, null: false
    t.text "ineligibility_reason"
    t.text "termination_reason"
    t.string "preferred_language"
    t.text "communication_notes"
    t.string "application_source"
    t.text "hiring_notes"
    t.uuid "desired_job_title_id"
    t.string "slug", null: false
    t.string "overtime_policy", default: "standard", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["desired_job_title_id"], name: "index_employees_on_desired_job_title_id"
    t.index ["person_id"], name: "index_employees_on_person_id"
    t.index ["slug"], name: "index_employees_on_slug", unique: true
  end

  create_table "employees_job_titles", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "starts_at"
    t.datetime "ends_at"
    t.integer "application_type"
    t.integer "offer_status"
    t.date "proposed_start_date"
    t.integer "proposed_salary_period"
    t.uuid "employee_id", null: false
    t.uuid "job_title_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_employees_job_titles_on_employee_id"
    t.index ["job_title_id"], name: "index_employees_job_titles_on_job_title_id"
    t.check_constraint "ends_at IS NULL OR ends_at > starts_at", name: "ensure_valid_job_title_dates"
  end

  create_table "employees_managers", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "manager_id", null: false
    t.uuid "employee_id", null: false
    t.datetime "starts_at", null: false
    t.datetime "ends_at"
    t.boolean "primary", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_employees_managers_on_employee_id"
    t.index ["manager_id", "employee_id"], name: "index_employees_managers_unique_relationship", unique: true, where: "(ends_at IS NULL)"
    t.index ["manager_id"], name: "index_employees_managers_on_manager_id"
  end

  create_table "employees_trainings", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.uuid "training_id", null: false
    t.date "due_on"
    t.datetime "completed_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id", "training_id"], name: "index_employees_trainings_on_employee_id_and_training_id", unique: true
    t.index ["employee_id"], name: "index_employees_trainings_on_employee_id"
    t.index ["training_id"], name: "index_employees_trainings_on_training_id"
  end

  create_table "employment_statuses", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name"
    t.datetime "active_at"
    t.datetime "inactive_at"
    t.text "notes"
    t.integer "order"
    t.uuid "employee_id", null: false
    t.uuid "updated_by_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_employment_statuses_on_employee_id"
    t.index ["updated_by_id"], name: "index_employment_statuses_on_updated_by_id"
  end

  create_table "event_details", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.text "description"
    t.uuid "calendar_event_id", null: false
    t.uuid "address_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["address_id"], name: "index_event_details_on_address_id"
    t.index ["calendar_event_id"], name: "index_event_details_on_calendar_event_id"
  end

  create_table "event_participants", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "calendar_event_id", null: false
    t.string "participant_type", null: false
    t.uuid "participant_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["calendar_event_id"], name: "index_event_participants_on_calendar_event_id"
    t.index ["participant_type", "participant_id"], name: "index_event_participants_on_participant"
  end

  create_table "flipper_features", force: :cascade do |t|
    t.string "key", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["key"], name: "index_flipper_features_on_key", unique: true
  end

  create_table "flipper_gates", force: :cascade do |t|
    t.string "feature_key", null: false
    t.string "key", null: false
    t.text "value"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["feature_key", "key", "value"], name: "index_flipper_gates_on_feature_key_and_key_and_value", unique: true
  end

  create_table "friendly_id_slugs", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "slug", null: false
    t.uuid "sluggable_id", null: false
    t.string "sluggable_type", limit: 50
    t.string "scope"
    t.datetime "created_at"
    t.index ["slug", "sluggable_type", "scope"], name: "index_friendly_id_slugs_on_slug_and_sluggable_type_and_scope", unique: true
    t.index ["slug", "sluggable_type"], name: "index_friendly_id_slugs_on_slug_and_sluggable_type"
    t.index ["sluggable_type", "sluggable_id"], name: "index_friendly_id_slugs_on_sluggable_type_and_sluggable_id"
  end

  create_table "good_job_batches", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.text "description"
    t.jsonb "serialized_properties"
    t.text "on_finish"
    t.text "on_success"
    t.text "on_discard"
    t.text "callback_queue_name"
    t.integer "callback_priority"
    t.datetime "enqueued_at"
    t.datetime "discarded_at"
    t.datetime "finished_at"
    t.datetime "jobs_finished_at"
  end

  create_table "good_job_executions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.uuid "active_job_id", null: false
    t.text "job_class"
    t.text "queue_name"
    t.jsonb "serialized_params"
    t.datetime "scheduled_at"
    t.datetime "finished_at"
    t.text "error"
    t.integer "error_event", limit: 2
    t.text "error_backtrace", array: true
    t.uuid "process_id"
    t.interval "duration"
    t.index ["active_job_id", "created_at"], name: "index_good_job_executions_on_active_job_id_and_created_at"
    t.index ["process_id", "created_at"], name: "index_good_job_executions_on_process_id_and_created_at"
  end

  create_table "good_job_processes", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.jsonb "state"
    t.integer "lock_type", limit: 2
  end

  create_table "good_job_settings", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.text "key"
    t.jsonb "value"
    t.index ["key"], name: "index_good_job_settings_on_key", unique: true
  end

  create_table "good_jobs", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.text "queue_name"
    t.integer "priority"
    t.jsonb "serialized_params"
    t.datetime "scheduled_at"
    t.datetime "performed_at"
    t.datetime "finished_at"
    t.text "error"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.uuid "active_job_id"
    t.text "concurrency_key"
    t.text "cron_key"
    t.uuid "retried_good_job_id"
    t.datetime "cron_at"
    t.uuid "batch_id"
    t.uuid "batch_callback_id"
    t.boolean "is_discrete"
    t.integer "executions_count"
    t.text "job_class"
    t.integer "error_event", limit: 2
    t.text "labels", array: true
    t.uuid "locked_by_id"
    t.datetime "locked_at"
    t.index ["active_job_id", "created_at"], name: "index_good_jobs_on_active_job_id_and_created_at"
    t.index ["batch_callback_id"], name: "index_good_jobs_on_batch_callback_id", where: "(batch_callback_id IS NOT NULL)"
    t.index ["batch_id"], name: "index_good_jobs_on_batch_id", where: "(batch_id IS NOT NULL)"
    t.index ["concurrency_key"], name: "index_good_jobs_on_concurrency_key_when_unfinished", where: "(finished_at IS NULL)"
    t.index ["cron_key", "created_at"], name: "index_good_jobs_on_cron_key_and_created_at_cond", where: "(cron_key IS NOT NULL)"
    t.index ["cron_key", "cron_at"], name: "index_good_jobs_on_cron_key_and_cron_at_cond", unique: true, where: "(cron_key IS NOT NULL)"
    t.index ["finished_at"], name: "index_good_jobs_jobs_on_finished_at", where: "((retried_good_job_id IS NULL) AND (finished_at IS NOT NULL))"
    t.index ["labels"], name: "index_good_jobs_on_labels", where: "(labels IS NOT NULL)", using: :gin
    t.index ["locked_by_id"], name: "index_good_jobs_on_locked_by_id", where: "(locked_by_id IS NOT NULL)"
    t.index ["priority", "created_at"], name: "index_good_job_jobs_for_candidate_lookup", where: "(finished_at IS NULL)"
    t.index ["priority", "created_at"], name: "index_good_jobs_jobs_on_priority_created_at_when_unfinished", order: { priority: "DESC NULLS LAST" }, where: "(finished_at IS NULL)"
    t.index ["priority", "scheduled_at"], name: "index_good_jobs_on_priority_scheduled_at_unfinished_unlocked", where: "((finished_at IS NULL) AND (locked_by_id IS NULL))"
    t.index ["queue_name", "scheduled_at"], name: "index_good_jobs_on_queue_name_and_scheduled_at", where: "(finished_at IS NULL)"
    t.index ["scheduled_at"], name: "index_good_jobs_on_scheduled_at", where: "(finished_at IS NULL)"
  end

  create_table "households", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.string "slug", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["slug"], name: "index_households_on_slug", unique: true
  end

  create_table "households_clients", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "household_id", null: false
    t.uuid "client_id", null: false
    t.date "starts_at", null: false
    t.date "ends_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_households_clients_on_client_id"
    t.index ["client_id"], name: "index_households_clients_one_open_per_client", unique: true, where: "(ends_at IS NULL)"
    t.index ["household_id"], name: "index_households_clients_on_household_id"
  end

  create_table "identifications", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "identificationable_type", null: false
    t.uuid "identificationable_id", null: false
    t.integer "id_type"
    t.text "number"
    t.text "notes"
    t.date "issued_at"
    t.date "expires_at"
    t.text "extra_fields"
    t.uuid "category_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["category_id"], name: "index_identifications_on_category_id"
    t.index ["identificationable_type", "identificationable_id"], name: "index_identifications_on_identificationable"
  end

  create_table "ihss_period_assignments", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "pay_period_id", null: false
    t.uuid "employee_id", null: false
    t.uuid "client_id", null: false
    t.decimal "hours", precision: 8, scale: 2, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_ihss_period_assignments_on_client_id"
    t.index ["employee_id"], name: "index_ihss_period_assignments_on_employee_id"
    t.index ["pay_period_id", "employee_id", "client_id"], name: "index_ihss_period_assignments_uniqueness", unique: true
    t.index ["pay_period_id"], name: "index_ihss_period_assignments_on_pay_period_id"
  end

  create_table "incident_reports", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "report_type", default: "sir", null: false
    t.datetime "occurred_at"
    t.datetime "reported_at"
    t.datetime "agency_notified_at"
    t.text "location"
    t.text "description"
    t.uuid "client_id", null: false
    t.uuid "doctor_id"
    t.uuid "reported_to_id", null: false
    t.uuid "reported_by_id", null: false
    t.uuid "category_id", null: false
    t.uuid "regional_center_id"
    t.string "incident_types", default: [], null: false, array: true
    t.string "sir_form_code"
    t.string "sir_form_revision"
    t.text "sir_answers"
    t.text "sir_form_snapshot"
    t.text "fir_details"
    t.datetime "finalized_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["category_id"], name: "index_incident_reports_on_category_id"
    t.index ["client_id"], name: "index_incident_reports_on_client_id"
    t.index ["doctor_id"], name: "index_incident_reports_on_doctor_id"
    t.index ["regional_center_id"], name: "index_incident_reports_on_regional_center_id"
    t.index ["report_type"], name: "index_incident_reports_on_report_type"
    t.index ["reported_by_id"], name: "index_incident_reports_on_reported_by_id"
    t.index ["reported_to_id"], name: "index_incident_reports_on_reported_to_id"
  end

  create_table "interview_notes", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.text "note"
    t.integer "recommendation"
    t.uuid "employee_id", null: false
    t.uuid "interview_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_interview_notes_on_employee_id"
    t.index ["interview_id"], name: "index_interview_notes_on_interview_id"
  end

  create_table "interview_participants", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "person_id", null: false
    t.uuid "interview_id", null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["interview_id"], name: "index_interview_participants_on_interview_id"
    t.index ["person_id"], name: "index_interview_participants_on_person_id"
  end

  create_table "interviews", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.datetime "scheduled_at"
    t.string "location"
    t.string "interview_type"
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_interviews_on_employee_id"
  end

  create_table "isp_template_objectives", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "isp_template_id", null: false
    t.string "title", null: false
    t.string "category"
    t.text "description"
    t.integer "position", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["isp_template_id"], name: "index_isp_template_objectives_on_isp_template_id"
  end

  create_table "isp_templates", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.string "slug", null: false
    t.text "description"
    t.integer "review_cadence", default: 0, null: false
    t.boolean "active", default: true, null: false
    t.integer "position", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_isp_templates_on_active"
    t.index ["name"], name: "index_isp_templates_on_name", unique: true
    t.index ["slug"], name: "index_isp_templates_on_slug", unique: true
  end

  create_table "job_titles", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.text "description"
    t.uuid "department_id"
    t.string "slug", null: false
    t.integer "position", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["department_id"], name: "index_job_titles_on_department_id"
    t.index ["position"], name: "index_job_titles_on_position"
    t.index ["slug"], name: "index_job_titles_on_slug", unique: true
  end

  create_table "job_titles_roles", id: false, force: :cascade do |t|
    t.uuid "job_title_id"
    t.uuid "role_id"
    t.index ["job_title_id", "role_id"], name: "index_job_titles_roles_on_job_title_id_and_role_id"
    t.index ["job_title_id"], name: "index_job_titles_roles_on_job_title_id"
    t.index ["role_id"], name: "index_job_titles_roles_on_role_id"
  end

  create_table "magic_link_tokens", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.string "token_digest", null: false
    t.datetime "expires_at", null: false
    t.datetime "consumed_at"
    t.string "ip"
    t.string "user_agent"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["token_digest"], name: "index_magic_link_tokens_on_token_digest", unique: true
    t.index ["user_id"], name: "index_magic_link_tokens_on_user_id"
  end

  create_table "mar_administrations", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "dose_id"
    t.uuid "prescription_id", null: false
    t.uuid "client_id", null: false
    t.uuid "administered_by_id", null: false
    t.uuid "shift_id"
    t.integer "outcome", null: false
    t.datetime "occurred_at", null: false
    t.integer "administration_mode", null: false
    t.decimal "amount"
    t.integer "amount_unit"
    t.integer "route"
    t.text "reason"
    t.text "prn_reason"
    t.text "notes"
    t.datetime "prn_follow_up_due_at"
    t.integer "prn_effectiveness"
    t.text "prn_follow_up_notes"
    t.datetime "prn_followed_up_at"
    t.uuid "witness_id"
    t.datetime "attested_at", null: false
    t.datetime "voided_at"
    t.text "void_reason"
    t.uuid "replaces_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["administered_by_id"], name: "index_mar_administrations_on_administered_by_id"
    t.index ["client_id", "occurred_at"], name: "index_mar_administrations_on_client_id_and_occurred_at"
    t.index ["dose_id"], name: "index_mar_administrations_on_dose_id"
    t.index ["prescription_id"], name: "index_mar_administrations_on_prescription_id"
    t.index ["prn_follow_up_due_at"], name: "index_mar_administrations_on_prn_follow_up_due_at", where: "((prn_followed_up_at IS NULL) AND (voided_at IS NULL))"
    t.index ["replaces_id"], name: "index_mar_administrations_on_replaces_id"
    t.index ["shift_id"], name: "index_mar_administrations_on_shift_id"
    t.index ["witness_id"], name: "index_mar_administrations_on_witness_id"
  end

  create_table "mar_count_lines", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "count_id", null: false
    t.uuid "prescription_id", null: false
    t.decimal "expected", null: false
    t.decimal "counted", null: false
    t.decimal "discrepancy", default: "0.0", null: false
    t.text "explanation"
    t.datetime "resolved_at"
    t.text "resolution"
    t.uuid "incident_report_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["count_id"], name: "index_mar_count_lines_on_count_id"
    t.index ["incident_report_id"], name: "index_mar_count_lines_on_incident_report_id"
    t.index ["prescription_id"], name: "index_mar_count_lines_on_prescription_id"
  end

  create_table "mar_counts", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "client_id", null: false
    t.uuid "counted_by_id", null: false
    t.uuid "witness_id", null: false
    t.uuid "shift_id"
    t.datetime "occurred_at", null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_mar_counts_on_client_id"
    t.index ["counted_by_id"], name: "index_mar_counts_on_counted_by_id"
    t.index ["shift_id"], name: "index_mar_counts_on_shift_id"
    t.index ["witness_id"], name: "index_mar_counts_on_witness_id"
  end

  create_table "mar_doses", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "prescription_id", null: false
    t.uuid "schedule_id", null: false
    t.uuid "client_id", null: false
    t.datetime "due_at", null: false
    t.datetime "window_starts_at", null: false
    t.datetime "window_ends_at", null: false
    t.integer "status", default: 0, null: false
    t.integer "escalation_level", default: 0, null: false
    t.datetime "resolved_at"
    t.text "review_notes"
    t.datetime "reviewed_at"
    t.uuid "incident_report_id"
    t.uuid "hospital_visit_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id", "due_at"], name: "index_mar_doses_on_client_id_and_due_at"
    t.index ["hospital_visit_id"], name: "index_mar_doses_on_hospital_visit_id"
    t.index ["incident_report_id"], name: "index_mar_doses_on_incident_report_id"
    t.index ["prescription_id"], name: "index_mar_doses_on_prescription_id"
    t.index ["schedule_id", "due_at"], name: "index_mar_doses_on_schedule_id_and_due_at", unique: true
    t.index ["schedule_id"], name: "index_mar_doses_on_schedule_id"
    t.index ["status", "window_ends_at"], name: "index_mar_doses_on_status_and_window_ends_at"
  end

  create_table "mar_inventory_entries", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "prescription_id", null: false
    t.integer "kind", null: false
    t.decimal "quantity", null: false
    t.decimal "balance_after", null: false
    t.uuid "performed_by_id", null: false
    t.uuid "witness_id"
    t.uuid "administration_id"
    t.uuid "count_line_id"
    t.string "source"
    t.text "reason"
    t.datetime "occurred_at", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["administration_id"], name: "index_mar_inventory_entries_on_administration_id"
    t.index ["count_line_id"], name: "index_mar_inventory_entries_on_count_line_id"
    t.index ["performed_by_id"], name: "index_mar_inventory_entries_on_performed_by_id"
    t.index ["prescription_id"], name: "index_mar_inventory_entries_on_prescription_id"
    t.index ["witness_id"], name: "index_mar_inventory_entries_on_witness_id"
  end

  create_table "mar_schedules", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "prescription_id", null: false
    t.string "times_of_day", default: [], null: false, array: true
    t.integer "days_of_week", array: true
    t.date "starts_on", null: false
    t.date "ends_on"
    t.integer "window_before_minutes", null: false
    t.integer "window_after_minutes", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["prescription_id"], name: "index_mar_schedules_on_prescription_id"
  end

  create_table "matching_tags", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.string "slug", null: false
    t.text "description"
    t.boolean "active", default: true, null: false
    t.integer "position", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_matching_tags_on_active"
    t.index ["name"], name: "index_matching_tags_on_name", unique: true
    t.index ["slug"], name: "index_matching_tags_on_slug", unique: true
  end

  create_table "medications", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.string "generic_name"
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "notification_preferences", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.string "rule_key", null: false
    t.string "muted_channels", default: [], null: false, array: true
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "rule_key"], name: "index_notification_preferences_on_user_id_and_rule_key", unique: true
    t.index ["user_id"], name: "index_notification_preferences_on_user_id"
  end

  create_table "notification_rule_recipients", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "notification_rule_id", null: false
    t.string "relationship"
    t.uuid "job_title_id"
    t.string "channels", default: [], null: false, array: true
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["job_title_id"], name: "index_notification_rule_recipients_on_job_title_id"
    t.index ["notification_rule_id", "job_title_id"], name: "index_notification_rule_recipients_on_job_title", unique: true, where: "(job_title_id IS NOT NULL)"
    t.index ["notification_rule_id", "relationship"], name: "index_notification_rule_recipients_on_relationship", unique: true, where: "(relationship IS NOT NULL)"
    t.index ["notification_rule_id"], name: "index_notification_rule_recipients_on_notification_rule_id"
    t.check_constraint "(relationship IS NULL) <> (job_title_id IS NULL)", name: "notification_rule_recipients_one_target"
  end

  create_table "notification_rules", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "key", null: false
    t.boolean "enabled", default: true, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["key"], name: "index_notification_rules_on_key", unique: true
  end

  create_table "notifications", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.string "kind", null: false
    t.string "severity", null: false
    t.string "subject_type"
    t.uuid "subject_id"
    t.text "title", null: false
    t.text "body"
    t.string "href"
    t.string "dedupe_key", null: false
    t.integer "escalation_level", default: 0, null: false
    t.boolean "requires_acknowledgement", default: false, null: false
    t.datetime "read_at"
    t.datetime "acknowledged_at"
    t.datetime "emailed_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["subject_type", "subject_id"], name: "index_notifications_on_subject"
    t.index ["user_id", "dedupe_key"], name: "index_notifications_on_user_id_and_dedupe_key", unique: true
    t.index ["user_id", "read_at"], name: "index_notifications_on_user_id_and_read_at"
    t.index ["user_id"], name: "index_notifications_on_user_id"
  end

  create_table "on_call_log_entries", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "occurred_at", null: false
    t.uuid "on_call_period_id", null: false
    t.uuid "incident_report_id"
    t.uuid "caller_employee_id"
    t.string "caller_name", null: false
    t.text "summary", null: false
    t.text "action_taken"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["caller_employee_id"], name: "index_on_call_log_entries_on_caller_employee_id"
    t.index ["incident_report_id"], name: "index_on_call_log_entries_on_incident_report_id"
    t.index ["on_call_period_id"], name: "index_on_call_log_entries_on_on_call_period_id"
  end

  create_table "on_call_log_entry_clients", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "on_call_log_entry_id", null: false
    t.uuid "client_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_on_call_log_entry_clients_on_client_id"
    t.index ["on_call_log_entry_id", "client_id"], name: "index_on_call_log_entry_clients_uniqueness", unique: true
    t.index ["on_call_log_entry_id"], name: "index_on_call_log_entry_clients_on_on_call_log_entry_id"
  end

  create_table "on_call_overrides", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.datetime "starts_at", null: false
    t.datetime "ends_at", null: false
    t.text "reason"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_on_call_overrides_on_employee_id"
  end

  create_table "on_call_periods", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "starts_at", null: false
    t.datetime "ends_at", null: false
    t.uuid "employee_id", null: false
    t.string "phone"
    t.string "source", null: false
    t.uuid "override_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_on_call_periods_on_employee_id"
    t.index ["override_id"], name: "index_on_call_periods_on_override_id"
    t.index ["source", "starts_at", "ends_at"], name: "index_on_call_periods_on_source_and_span"
    t.index ["starts_at"], name: "index_on_call_periods_on_starts_at_rotation_unique", unique: true, where: "((source)::text = 'rotation'::text)"
  end

  create_table "on_call_rotation_members", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.integer "position", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_on_call_rotation_members_on_employee_id", unique: true
  end

  create_table "overtime_exemptions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.boolean "active", default: true, null: false
    t.jsonb "criteria", default: [], null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "pay_periods", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "starts_at"
    t.datetime "ends_at"
    t.integer "status"
    t.datetime "approved_at"
    t.integer "period_type"
    t.jsonb "config_snapshot"
    t.datetime "finalized_at"
    t.string "slug", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["slug"], name: "index_pay_periods_on_slug", unique: true
    t.index ["starts_at", "ends_at"], name: "index_pay_periods_on_starts_at_and_ends_at", unique: true
  end

  create_table "payroll_adjustments", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "pay_period_id", null: false
    t.uuid "employee_id"
    t.uuid "timesheet_id"
    t.uuid "user_id", null: false
    t.text "reason", null: false
    t.jsonb "change_set", default: {}, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_payroll_adjustments_on_employee_id"
    t.index ["pay_period_id"], name: "index_payroll_adjustments_on_pay_period_id"
    t.index ["timesheet_id"], name: "index_payroll_adjustments_on_timesheet_id"
    t.index ["user_id"], name: "index_payroll_adjustments_on_user_id"
  end

  create_table "people", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "first_name"
    t.string "middle_name"
    t.string "last_name"
    t.string "nick_name"
    t.text "dob"
    t.jsonb "characteristics"
    t.uuid "user_id"
    t.string "slug", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["slug"], name: "index_people_on_slug", unique: true
    t.index ["user_id"], name: "index_people_on_user_id"
  end

  create_table "pg_search_documents", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.text "content"
    t.text "label"
    t.string "searchable_type"
    t.uuid "searchable_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["searchable_type", "searchable_id"], name: "index_pg_search_documents_on_searchable"
  end

  create_table "pharmacies", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.string "phone"
    t.string "fax"
    t.text "address"
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_pharmacies_on_name"
  end

  create_table "phones", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name"
    t.string "number", null: false
    t.string "extension"
    t.text "notes"
    t.uuid "category_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.uuid "contact_id"
    t.index ["category_id"], name: "index_phones_on_category_id"
    t.index ["contact_id"], name: "index_phones_on_contact_id"
  end

  create_table "prescriptions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "medication_id", null: false
    t.uuid "client_id", null: false
    t.date "starts_at"
    t.date "ends_at"
    t.uuid "doctor_id", null: false
    t.uuid "dosage_id", null: false
    t.decimal "units_per_dose", default: "1.0", null: false
    t.integer "administration_mode", default: 0, null: false
    t.integer "controlled_schedule"
    t.boolean "track_inventory", default: false, null: false
    t.text "prn_indication"
    t.integer "prn_min_interval_minutes"
    t.integer "prn_max_doses_per_day"
    t.integer "prn_follow_up_minutes"
    t.text "instructions"
    t.text "rx_number"
    t.uuid "pharmacy_id"
    t.datetime "discontinued_at"
    t.text "discontinued_reason"
    t.uuid "replaces_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_prescriptions_on_client_id"
    t.index ["doctor_id"], name: "index_prescriptions_on_doctor_id"
    t.index ["dosage_id"], name: "index_prescriptions_on_dosage_id"
    t.index ["medication_id"], name: "index_prescriptions_on_medication_id"
    t.index ["pharmacy_id"], name: "index_prescriptions_on_pharmacy_id"
    t.index ["replaces_id"], name: "index_prescriptions_on_replaces_id"
  end

  create_table "regional_centers", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "code", null: false
    t.string "name", null: false
    t.boolean "active", default: true, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_regional_centers_on_active"
    t.index ["code"], name: "index_regional_centers_on_code", unique: true
  end

  create_table "report_definitions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.string "slug", null: false
    t.string "resource_key", null: false
    t.string "mode", default: "list", null: false
    t.string "format", default: "xlsx", null: false
    t.text "description"
    t.string "category"
    t.jsonb "columns", default: [], null: false
    t.jsonb "default_filters", default: {}, null: false
    t.jsonb "grouper_keys", default: [], null: false
    t.jsonb "aggregator_keys", default: [], null: false
    t.boolean "system", default: false, null: false
    t.uuid "created_by_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["category"], name: "index_report_definitions_on_category"
    t.index ["created_by_id"], name: "index_report_definitions_on_created_by_id"
    t.index ["resource_key"], name: "index_report_definitions_on_resource_key"
    t.index ["slug"], name: "index_report_definitions_on_slug", unique: true
    t.index ["system"], name: "index_report_definitions_on_system"
  end

  create_table "report_requests", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "report_definition_id", null: false
    t.string "status", default: "pending", null: false
    t.jsonb "params", default: {}, null: false
    t.jsonb "definition_snapshot", default: {}, null: false
    t.uuid "requested_by_id", null: false
    t.text "error_message"
    t.datetime "completed_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["completed_at"], name: "index_report_requests_on_completed_at"
    t.index ["report_definition_id"], name: "index_report_requests_on_report_definition_id"
    t.index ["requested_by_id"], name: "index_report_requests_on_requested_by_id"
    t.index ["status"], name: "index_report_requests_on_status"
  end

  create_table "requirement_items", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "requirement_id", null: false
    t.string "fulfillable_type"
    t.uuid "fulfillable_id"
    t.integer "credential_type"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["fulfillable_type", "fulfillable_id"], name: "index_requirement_items_on_fulfillable"
    t.index ["requirement_id", "credential_type"], name: "index_req_items_on_req_credential_type_unique", unique: true, where: "(credential_type IS NOT NULL)"
    t.index ["requirement_id", "fulfillable_type", "fulfillable_id"], name: "index_req_items_on_req_fulfillable_unique", unique: true, where: "(fulfillable_id IS NOT NULL)"
    t.index ["requirement_id"], name: "index_requirement_items_on_requirement_id"
  end

  create_table "requirement_types", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name"
    t.text "description"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "requirements", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name"
    t.text "description"
    t.uuid "requirement_type_id", null: false
    t.string "scope_type"
    t.uuid "scope_id"
    t.integer "enforcement", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["enforcement"], name: "index_requirements_on_enforcement"
    t.index ["requirement_type_id"], name: "index_requirements_on_requirement_type_id"
    t.index ["scope_type", "scope_id"], name: "index_requirements_on_scope"
  end

  create_table "roles", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name"
    t.string "resource_type"
    t.uuid "resource_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["name", "resource_type", "resource_id"], name: "index_roles_on_name_and_resource_type_and_resource_id"
    t.index ["resource_type", "resource_id"], name: "index_roles_on_resource"
  end

  create_table "sensitive_access_events", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.string "action", null: false
    t.string "record_type", null: false
    t.uuid "record_id", null: false
    t.string "ip"
    t.string "user_agent"
    t.jsonb "metadata", default: {}, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["action"], name: "index_sensitive_access_events_on_action"
    t.index ["record_type", "record_id"], name: "index_sensitive_access_events_on_record_type_and_record_id"
    t.index ["user_id", "created_at"], name: "index_sensitive_access_events_on_user_id_and_created_at"
    t.index ["user_id"], name: "index_sensitive_access_events_on_user_id"
  end

  create_table "service_types", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.string "slug", null: false
    t.boolean "active", default: true, null: false
    t.boolean "system", default: false, null: false
    t.boolean "assignable", default: true, null: false
    t.integer "position", default: 0, null: false
    t.boolean "billable", default: true, null: false
    t.boolean "payable", default: true, null: false
    t.boolean "counts_toward_coverage", default: true, null: false
    t.boolean "requires_notes", default: false, null: false
    t.boolean "tracks_mileage", default: false, null: false
    t.boolean "allows_shift_notes", default: false, null: false
    t.string "color", default: "#2F6FED", null: false
    t.string "border_left_color"
    t.string "bar_left_color"
    t.string "bar_right_color"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_service_types_on_active"
    t.index ["name"], name: "index_service_types_on_name", unique: true
    t.index ["position"], name: "index_service_types_on_position"
    t.index ["slug"], name: "index_service_types_on_slug", unique: true
  end

  create_table "settings", force: :cascade do |t|
    t.string "var", null: false
    t.text "value"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["var"], name: "index_settings_on_var", unique: true
  end

  create_table "shift_notes", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "shift_id", null: false
    t.uuid "client_id"
    t.text "body"
    t.text "client_response"
    t.boolean "concern_reported", default: false, null: false
    t.text "follow_up_notes"
    t.string "status", default: "draft", null: false
    t.datetime "submitted_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_shift_notes_on_client_id"
    t.index ["shift_id", "client_id"], name: "index_shift_notes_on_shift_id_and_client_id", unique: true
    t.index ["shift_id"], name: "index_shift_notes_on_shift_id"
    t.index ["shift_id"], name: "index_shift_notes_on_shift_id_without_client", unique: true, where: "(client_id IS NULL)"
    t.index ["status"], name: "index_shift_notes_on_status"
  end

  create_table "shift_occurrence_approvals", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "shift_id", null: false
    t.datetime "occurrence_starts_at", null: false
    t.datetime "facilitator_approved_at", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["shift_id", "occurrence_starts_at"], name: "index_shift_occurrence_approvals_uniqueness", unique: true
    t.index ["shift_id"], name: "index_shift_occurrence_approvals_on_shift_id"
  end

  create_table "shift_occurrence_overrides", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "shift_id", null: false
    t.datetime "occurrence_starts_at", null: false
    t.boolean "ihss"
    t.decimal "ihss_hours", precision: 6, scale: 2
    t.decimal "mileage", precision: 8, scale: 2
    t.uuid "service_type_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["service_type_id"], name: "index_shift_occurrence_overrides_on_service_type_id"
    t.index ["shift_id", "occurrence_starts_at"], name: "index_shift_occurrence_overrides_uniqueness", unique: true
    t.index ["shift_id"], name: "index_shift_occurrence_overrides_on_shift_id"
  end

  create_table "shift_scheduling_notices", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "shift_id", null: false
    t.string "kinds", default: [], null: false, array: true
    t.text "explanation", null: false
    t.integer "gap_minutes"
    t.decimal "overtime_hours", precision: 8, scale: 2
    t.decimal "double_time_hours", precision: 8, scale: 2
    t.uuid "created_by_id", null: false
    t.datetime "acknowledged_at"
    t.uuid "acknowledged_by_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["acknowledged_at"], name: "index_shift_scheduling_notices_on_acknowledged_at"
    t.index ["acknowledged_by_id"], name: "index_shift_scheduling_notices_on_acknowledged_by_id"
    t.index ["created_by_id"], name: "index_shift_scheduling_notices_on_created_by_id"
    t.index ["kinds"], name: "index_shift_scheduling_notices_on_kinds", using: :gin
    t.index ["shift_id"], name: "index_shift_scheduling_notices_on_shift_id", unique: true
  end

  create_table "shift_template_entries", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "shift_template_id", null: false
    t.uuid "employee_id", null: false
    t.uuid "service_type_id", null: false
    t.integer "day_of_week"
    t.time "starts_at"
    t.time "ends_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_shift_template_entries_on_employee_id"
    t.index ["service_type_id"], name: "index_shift_template_entries_on_service_type_id"
    t.index ["shift_template_id"], name: "index_shift_template_entries_on_shift_template_id"
  end

  create_table "shift_template_entry_clients", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "shift_template_entry_id", null: false
    t.uuid "client_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_shift_template_entry_clients_on_client_id"
    t.index ["shift_template_entry_id", "client_id"], name: "index_shift_template_entry_clients_on_entry_and_client", unique: true
    t.index ["shift_template_entry_id"], name: "index_shift_template_entry_clients_on_shift_template_entry_id"
  end

  create_table "shift_templates", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name"
    t.uuid "client_id"
    t.uuid "household_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["client_id"], name: "index_shift_templates_on_client_id"
    t.index ["household_id"], name: "index_shift_templates_on_household_id"
    t.check_constraint "client_id IS NOT NULL AND household_id IS NULL OR client_id IS NULL AND household_id IS NOT NULL", name: "shift_templates_owner_present"
  end

  create_table "shifts", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id"
    t.uuid "calendar_event_id", null: false
    t.uuid "timesheet_id"
    t.uuid "service_type_id", null: false
    t.uuid "support_contact_id"
    t.date "facilitator_approved_at"
    t.boolean "ihss", default: false, null: false
    t.decimal "mileage", precision: 8, scale: 2
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["calendar_event_id"], name: "index_shifts_on_calendar_event_id", unique: true
    t.index ["employee_id"], name: "index_shifts_on_employee_id"
    t.index ["service_type_id"], name: "index_shifts_on_service_type_id"
    t.index ["support_contact_id"], name: "index_shifts_on_support_contact_id"
    t.index ["timesheet_id"], name: "index_shifts_on_timesheet_id"
    t.check_constraint "employee_id IS NOT NULL OR support_contact_id IS NOT NULL", name: "shifts_require_assignee"
  end

  create_table "time_off_requests", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "employee_id", null: false
    t.integer "kind", null: false
    t.datetime "starts_at", null: false
    t.datetime "ends_at", null: false
    t.decimal "hours", precision: 8, scale: 2, null: false
    t.decimal "hours_per_day", precision: 8, scale: 2, null: false
    t.integer "status", default: 0, null: false
    t.datetime "reviewed_at"
    t.text "review_note"
    t.uuid "shift_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id", "status"], name: "index_time_off_requests_on_employee_id_and_status"
    t.index ["employee_id"], name: "index_time_off_requests_on_employee_id"
    t.index ["shift_id"], name: "index_time_off_requests_on_shift_id"
    t.index ["status"], name: "index_time_off_requests_on_status"
  end

  create_table "timesheets", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.integer "status"
    t.decimal "total_regular_hours"
    t.decimal "total_ot_hours"
    t.decimal "total_pto_hours"
    t.decimal "total_sick_hours"
    t.jsonb "approval_snapshot", default: {}, null: false
    t.date "approved_at"
    t.uuid "pay_period_id", null: false
    t.uuid "employee_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_timesheets_on_employee_id"
    t.index ["pay_period_id", "employee_id"], name: "index_timesheets_on_pay_period_id_and_employee_id", unique: true
  end

  create_table "totp_credentials", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.text "secret_ciphertext", null: false
    t.datetime "confirmed_at"
    t.datetime "last_used_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_totp_credentials_on_user_id", unique: true
  end

  create_table "trainings", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name"
    t.text "description"
    t.integer "estimated_minutes"
    t.integer "status", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "two_factor_recovery_codes", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.string "code_digest", null: false
    t.datetime "consumed_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "consumed_at"], name: "index_two_factor_recovery_codes_on_user_id_and_consumed_at"
    t.index ["user_id"], name: "index_two_factor_recovery_codes_on_user_id"
  end

  create_table "user_sessions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.string "token_digest", null: false
    t.string "ip"
    t.string "user_agent"
    t.string "device_label"
    t.datetime "last_seen_at", null: false
    t.datetime "revoked_at"
    t.string "revoked_reason"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["token_digest"], name: "index_user_sessions_on_token_digest", unique: true
    t.index ["user_id", "revoked_at"], name: "index_user_sessions_on_user_id_and_revoked_at"
    t.index ["user_id"], name: "index_user_sessions_on_user_id"
  end

  create_table "users", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "email", null: false
    t.string "encrypted_password", null: false
    t.string "reset_password_token"
    t.datetime "reset_password_sent_at"
    t.datetime "remember_created_at"
    t.integer "sign_in_count", default: 0, null: false
    t.datetime "current_sign_in_at"
    t.datetime "last_sign_in_at"
    t.string "current_sign_in_ip"
    t.string "last_sign_in_ip"
    t.string "confirmation_token"
    t.datetime "confirmed_at"
    t.datetime "confirmation_sent_at"
    t.string "unconfirmed_email"
    t.integer "failed_attempts", default: 0, null: false
    t.string "unlock_token"
    t.datetime "locked_at"
    t.integer "invitation_limit"
    t.integer "invitations_count", default: 0
    t.boolean "active", default: true, null: false
    t.string "time_zone", default: "America/Los_Angeles"
    t.jsonb "table_preferences", default: {}
    t.jsonb "user_preferences", default: {}
    t.string "slug", null: false
    t.boolean "force_password_reset", default: false, null: false
    t.datetime "two_factor_grace_started_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["confirmation_token"], name: "index_users_on_confirmation_token", unique: true
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
    t.index ["slug"], name: "index_users_on_slug", unique: true
    t.index ["table_preferences"], name: "index_users_on_table_preferences", using: :gin
    t.index ["unlock_token"], name: "index_users_on_unlock_token", unique: true
    t.index ["user_preferences"], name: "index_users_on_user_preferences", using: :gin
  end

  create_table "users_roles", id: false, force: :cascade do |t|
    t.uuid "user_id"
    t.uuid "role_id"
    t.index ["role_id"], name: "index_users_roles_on_role_id"
    t.index ["user_id", "role_id"], name: "index_users_roles_on_user_id_and_role_id"
    t.index ["user_id"], name: "index_users_roles_on_user_id"
  end

  create_table "vendors", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name", null: false
    t.text "notes"
    t.string "slug", null: false
    t.uuid "category_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["category_id"], name: "index_vendors_on_category_id"
    t.index ["slug"], name: "index_vendors_on_slug", unique: true
  end

  create_table "versions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "whodunnit"
    t.datetime "created_at"
    t.string "item_id", null: false
    t.string "item_type", null: false
    t.string "event", null: false
    t.text "object"
    t.text "object_changes"
    t.index ["item_type", "item_id"], name: "index_versions_on_item_type_and_item_id"
  end

  create_table "webauthn_credentials", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.string "external_id", null: false
    t.text "public_key", null: false
    t.bigint "sign_count", default: 0, null: false
    t.string "nickname", null: false
    t.string "authenticator_type", null: false
    t.string "usage", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["external_id"], name: "index_webauthn_credentials_on_external_id", unique: true
    t.index ["user_id", "usage"], name: "index_webauthn_credentials_on_user_id_and_usage"
    t.index ["user_id"], name: "index_webauthn_credentials_on_user_id"
  end

  create_table "websites", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "name"
    t.string "url", null: false
    t.uuid "category_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.uuid "contact_id"
    t.index ["category_id"], name: "index_websites_on_category_id"
    t.index ["contact_id"], name: "index_websites_on_contact_id"
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "addresses", "categories"
  add_foreign_key "addresses", "contacts"
  add_foreign_key "authentication_events", "user_sessions"
  add_foreign_key "authentication_events", "users"
  add_foreign_key "calendar_event_exceptions", "calendar_events"
  add_foreign_key "calendar_events", "calendar_events", column: "parent_id"
  add_foreign_key "calendar_events", "categories"
  add_foreign_key "calendar_recurring_patterns", "calendar_events"
  add_foreign_key "categories", "categories", column: "parent_id"
  add_foreign_key "client_allergies", "clients"
  add_foreign_key "client_appointments", "clients"
  add_foreign_key "client_appointments", "doctors", on_delete: :nullify
  add_foreign_key "client_appointments", "incident_reports", on_delete: :nullify
  add_foreign_key "client_diagnoses", "clients"
  add_foreign_key "client_diagnoses", "doctors"
  add_foreign_key "client_emergency_plan_responses", "client_emergency_plans", column: "emergency_plan_id"
  add_foreign_key "client_emergency_plans", "client_support_contacts", column: "emergency_contact_1_id", on_delete: :nullify
  add_foreign_key "client_emergency_plans", "client_support_contacts", column: "emergency_contact_2_id", on_delete: :nullify
  add_foreign_key "client_emergency_plans", "client_support_contacts", column: "evacuation_contact_1_id", on_delete: :nullify
  add_foreign_key "client_emergency_plans", "client_support_contacts", column: "evacuation_contact_2_id", on_delete: :nullify
  add_foreign_key "client_emergency_plans", "clients"
  add_foreign_key "client_emergency_plans", "doctors", column: "physician_id", on_delete: :nullify
  add_foreign_key "client_emergency_plans", "employees", column: "agency_contact_employee_id", on_delete: :nullify
  add_foreign_key "client_enrollments", "clients"
  add_foreign_key "client_enrollments", "vendors"
  add_foreign_key "client_health_passport_adls", "client_health_passports", column: "health_passport_id", on_delete: :cascade
  add_foreign_key "client_health_passports", "clients"
  add_foreign_key "client_hospital_visits", "clients"
  add_foreign_key "client_hospital_visits", "doctors"
  add_foreign_key "client_hospital_visits", "incident_reports"
  add_foreign_key "client_isp_objectives", "client_isps"
  add_foreign_key "client_isp_reviews", "client_isps"
  add_foreign_key "client_isps", "clients"
  add_foreign_key "client_isps", "isp_templates", on_delete: :nullify
  add_foreign_key "client_links", "clients"
  add_foreign_key "client_matching_taggings", "clients", on_delete: :cascade
  add_foreign_key "client_matching_taggings", "matching_tags"
  add_foreign_key "client_service_logs", "clients"
  add_foreign_key "client_sop_guides", "clients"
  add_foreign_key "client_support_contacts", "clients"
  add_foreign_key "client_support_contacts", "people"
  add_foreign_key "clients", "people"
  add_foreign_key "clients", "regional_centers"
  add_foreign_key "clients_attendants", "clients"
  add_foreign_key "clients_attendants", "employees", column: "attendant_id"
  add_foreign_key "clients_managers", "clients"
  add_foreign_key "clients_managers", "employees", column: "manager_id"
  add_foreign_key "clients_trainings", "clients"
  add_foreign_key "clients_trainings", "trainings"
  add_foreign_key "clock_entries", "employees"
  add_foreign_key "clock_entries", "shifts"
  add_foreign_key "companies", "regional_centers"
  add_foreign_key "compliance_corrective_actions", "compliance_form_submissions", column: "form_submission_id"
  add_foreign_key "compliance_corrective_actions", "incident_reports"
  add_foreign_key "compliance_form_answers", "compliance_form_items", column: "form_item_id"
  add_foreign_key "compliance_form_answers", "compliance_form_submissions", column: "form_submission_id"
  add_foreign_key "compliance_form_items", "compliance_form_sections", column: "form_section_id"
  add_foreign_key "compliance_form_sections", "compliance_form_templates", column: "form_template_id"
  add_foreign_key "compliance_form_submissions", "clients"
  add_foreign_key "compliance_form_submissions", "compliance_form_templates", column: "form_template_id"
  add_foreign_key "compliance_form_submissions", "employees", column: "conducted_by_id"
  add_foreign_key "compliance_form_submissions", "households"
  add_foreign_key "contacts", "addresses", column: "primary_address_id", on_delete: :nullify
  add_foreign_key "contacts", "emails", column: "primary_email_id", on_delete: :nullify
  add_foreign_key "contacts", "phones", column: "primary_phone_id", on_delete: :nullify
  add_foreign_key "doctors", "people"
  add_foreign_key "doctors_clients", "clients"
  add_foreign_key "doctors_clients", "doctors"
  add_foreign_key "document_versions", "documents"
  add_foreign_key "document_versions", "users", column: "uploaded_by_id"
  add_foreign_key "documents", "categories"
  add_foreign_key "emails", "categories"
  add_foreign_key "emails", "contacts"
  add_foreign_key "employee_application_outcomes", "employees"
  add_foreign_key "employee_application_outcomes", "users", column: "recorded_by_id"
  add_foreign_key "employee_clearances", "employees"
  add_foreign_key "employee_credentials", "employees"
  add_foreign_key "employee_emergency_contacts", "employees"
  add_foreign_key "employee_emergency_contacts", "people"
  add_foreign_key "employee_matching_taggings", "employees", on_delete: :cascade
  add_foreign_key "employee_matching_taggings", "matching_tags"
  add_foreign_key "employee_offers", "employees"
  add_foreign_key "employee_offers", "job_titles"
  add_foreign_key "employee_references", "employees"
  add_foreign_key "employee_references", "people"
  add_foreign_key "employees", "job_titles", column: "desired_job_title_id"
  add_foreign_key "employees", "people"
  add_foreign_key "employees_job_titles", "employees"
  add_foreign_key "employees_job_titles", "job_titles"
  add_foreign_key "employees_managers", "employees"
  add_foreign_key "employees_managers", "employees", column: "manager_id"
  add_foreign_key "employees_trainings", "employees"
  add_foreign_key "employees_trainings", "trainings"
  add_foreign_key "employment_statuses", "employees"
  add_foreign_key "employment_statuses", "users", column: "updated_by_id"
  add_foreign_key "event_details", "addresses"
  add_foreign_key "event_details", "calendar_events"
  add_foreign_key "event_participants", "calendar_events"
  add_foreign_key "households_clients", "clients"
  add_foreign_key "households_clients", "households"
  add_foreign_key "identifications", "categories"
  add_foreign_key "ihss_period_assignments", "clients"
  add_foreign_key "ihss_period_assignments", "employees"
  add_foreign_key "ihss_period_assignments", "pay_periods"
  add_foreign_key "incident_reports", "categories"
  add_foreign_key "incident_reports", "clients"
  add_foreign_key "incident_reports", "doctors"
  add_foreign_key "incident_reports", "people", column: "reported_by_id"
  add_foreign_key "incident_reports", "people", column: "reported_to_id"
  add_foreign_key "incident_reports", "regional_centers"
  add_foreign_key "interview_notes", "employees"
  add_foreign_key "interview_notes", "interviews"
  add_foreign_key "interview_participants", "interviews"
  add_foreign_key "interview_participants", "people"
  add_foreign_key "interviews", "employees"
  add_foreign_key "isp_template_objectives", "isp_templates"
  add_foreign_key "job_titles", "departments"
  add_foreign_key "magic_link_tokens", "users"
  add_foreign_key "mar_administrations", "clients"
  add_foreign_key "mar_administrations", "employees", column: "administered_by_id"
  add_foreign_key "mar_administrations", "employees", column: "witness_id"
  add_foreign_key "mar_administrations", "mar_administrations", column: "replaces_id"
  add_foreign_key "mar_administrations", "mar_doses", column: "dose_id"
  add_foreign_key "mar_administrations", "prescriptions"
  add_foreign_key "mar_administrations", "shifts"
  add_foreign_key "mar_count_lines", "incident_reports"
  add_foreign_key "mar_count_lines", "mar_counts", column: "count_id"
  add_foreign_key "mar_count_lines", "prescriptions"
  add_foreign_key "mar_counts", "clients"
  add_foreign_key "mar_counts", "employees", column: "counted_by_id"
  add_foreign_key "mar_counts", "employees", column: "witness_id"
  add_foreign_key "mar_counts", "shifts"
  add_foreign_key "mar_doses", "client_hospital_visits", column: "hospital_visit_id"
  add_foreign_key "mar_doses", "clients"
  add_foreign_key "mar_doses", "incident_reports"
  add_foreign_key "mar_doses", "mar_schedules", column: "schedule_id"
  add_foreign_key "mar_doses", "prescriptions"
  add_foreign_key "mar_inventory_entries", "employees", column: "performed_by_id"
  add_foreign_key "mar_inventory_entries", "employees", column: "witness_id"
  add_foreign_key "mar_inventory_entries", "mar_administrations", column: "administration_id"
  add_foreign_key "mar_inventory_entries", "mar_count_lines", column: "count_line_id"
  add_foreign_key "mar_inventory_entries", "prescriptions"
  add_foreign_key "mar_schedules", "prescriptions"
  add_foreign_key "notification_preferences", "users", on_delete: :cascade
  add_foreign_key "notification_rule_recipients", "job_titles", on_delete: :cascade
  add_foreign_key "notification_rule_recipients", "notification_rules", on_delete: :cascade
  add_foreign_key "notifications", "users"
  add_foreign_key "on_call_log_entries", "employees", column: "caller_employee_id"
  add_foreign_key "on_call_log_entries", "incident_reports"
  add_foreign_key "on_call_log_entries", "on_call_periods"
  add_foreign_key "on_call_log_entry_clients", "clients"
  add_foreign_key "on_call_log_entry_clients", "on_call_log_entries"
  add_foreign_key "on_call_overrides", "employees"
  add_foreign_key "on_call_periods", "employees"
  add_foreign_key "on_call_periods", "on_call_overrides", column: "override_id", on_delete: :cascade
  add_foreign_key "on_call_rotation_members", "employees", on_delete: :cascade
  add_foreign_key "payroll_adjustments", "employees"
  add_foreign_key "payroll_adjustments", "pay_periods"
  add_foreign_key "payroll_adjustments", "timesheets"
  add_foreign_key "payroll_adjustments", "users"
  add_foreign_key "people", "users"
  add_foreign_key "phones", "categories"
  add_foreign_key "phones", "contacts"
  add_foreign_key "prescriptions", "clients"
  add_foreign_key "prescriptions", "doctors"
  add_foreign_key "prescriptions", "dosages"
  add_foreign_key "prescriptions", "medications"
  add_foreign_key "prescriptions", "pharmacies"
  add_foreign_key "prescriptions", "prescriptions", column: "replaces_id"
  add_foreign_key "report_definitions", "users", column: "created_by_id"
  add_foreign_key "report_requests", "report_definitions"
  add_foreign_key "report_requests", "users", column: "requested_by_id"
  add_foreign_key "requirement_items", "requirements"
  add_foreign_key "requirements", "requirement_types"
  add_foreign_key "sensitive_access_events", "users"
  add_foreign_key "shift_notes", "clients"
  add_foreign_key "shift_notes", "shifts"
  add_foreign_key "shift_occurrence_approvals", "shifts"
  add_foreign_key "shift_occurrence_overrides", "service_types"
  add_foreign_key "shift_occurrence_overrides", "shifts"
  add_foreign_key "shift_scheduling_notices", "shifts"
  add_foreign_key "shift_scheduling_notices", "users", column: "acknowledged_by_id"
  add_foreign_key "shift_scheduling_notices", "users", column: "created_by_id"
  add_foreign_key "shift_template_entries", "employees"
  add_foreign_key "shift_template_entries", "service_types"
  add_foreign_key "shift_template_entries", "shift_templates"
  add_foreign_key "shift_template_entry_clients", "clients"
  add_foreign_key "shift_template_entry_clients", "shift_template_entries"
  add_foreign_key "shift_templates", "clients"
  add_foreign_key "shift_templates", "households"
  add_foreign_key "shifts", "calendar_events"
  add_foreign_key "shifts", "client_support_contacts", column: "support_contact_id"
  add_foreign_key "shifts", "employees"
  add_foreign_key "shifts", "service_types"
  add_foreign_key "shifts", "timesheets"
  add_foreign_key "time_off_requests", "employees"
  add_foreign_key "time_off_requests", "shifts"
  add_foreign_key "timesheets", "employees"
  add_foreign_key "timesheets", "pay_periods"
  add_foreign_key "totp_credentials", "users"
  add_foreign_key "two_factor_recovery_codes", "users"
  add_foreign_key "user_sessions", "users"
  add_foreign_key "vendors", "categories"
  add_foreign_key "webauthn_credentials", "users"
  add_foreign_key "websites", "categories"
  add_foreign_key "websites", "contacts"
end
