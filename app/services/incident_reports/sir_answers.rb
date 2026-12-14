module IncidentReports
  class SirAnswers
    ENCRYPTED_COLUMN_KEYS = %w[
      client_name
      client_dob
      client_uci
      client_address
      case_manager_name
      regional_center_notified_person
      incident_type_other
      crime_type_other
      hospital_type_other
      other_type_specify
      medical_treatment
      treating_physician
      hospital_name
      other_custodian_name
      other_custodian_address
      other_custodian_city_zip
      other_custodian_phone
      ccl_contact_name
      cps_contact_name
      parent_guardian_contact_name
      police_contact_name
      police_badge
      dhs_contact_name
      aps_contact_name
      ltco_contact_name
      other_agency_label
      other_agency_contact_name
      individual_priority
      immediate_action
      prevention_plan
      witnesses
      optional_comments
      reporting_person_name
      reporting_person_phone
      signature_text
    ].freeze

    def self.from_column_hash(row, form: SirForm.current)
      new(row, form: form).from_column_hash
    end

    def self.normalize(answers, form: SirForm.current)
      new(answers, form: form).normalize
    end

    def initialize(source, form:)
      @source = source.to_h.stringify_keys
      @form = form
    end

    def from_column_hash
      answers = {}
      form.answer_fields.each do |field|
        key = field.fetch("key")
        raw = source[key]
        raw = decrypt_if_needed(key, raw)
        answers[key] = cast_for_storage(raw, field.fetch("kind"))
      end
      answers
    end

    def normalize
      answers = {}
      form.answer_fields.each do |field|
        key = field.fetch("key")
        next unless source.key?(key)

        answers[key] = cast_for_storage(source[key], field.fetch("kind"))
      end
      source.except(*form.answer_keys).merge(answers)
    end

    private

    attr_reader :source, :form

    def decrypt_if_needed(key, value)
      return value unless ENCRYPTED_COLUMN_KEYS.include?(key)
      return value if value.blank?

      ActiveRecord::Encryption.encryptor.decrypt(value)
    rescue ActiveRecord::Encryption::Errors::Decryption, ActiveRecord::Encryption::Errors::Encoding
      value
    end

    def cast_for_storage(value, kind)
      case kind
      when "boolean"
        ActiveModel::Type::Boolean.new.cast(value) == true
      when "date"
        cast_date(value)
      else
        value.presence
      end
    end

    def cast_date(value)
      return if value.blank?
      return value.iso8601 if value.respond_to?(:iso8601) && !value.is_a?(String)

      Date.parse(value.to_s).iso8601
    rescue Date::Error
      value.to_s
    end
  end
end
