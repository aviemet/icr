module IncidentReports
  class SirExportPayload
    def self.call(incident_report)
      new(incident_report).call
    end

    def initialize(incident_report)
      @incident_report = incident_report
      @company = Company.instance
    end

    def call
      {
        client_name: incident_report.client_name,
        client_dob: format_date_text(incident_report.client_dob),
        client_sex: incident_report.client_sex,
        client_uci: incident_report.client_uci,
        client_address: incident_report.client_address,
        report_date: format_date(incident_report.report_date),
        case_manager_name: incident_report.case_manager_name,
        incident_types: Array(incident_report.incident_types),
        incident_type_other: incident_report.incident_type_other,
        crime_type_other: incident_report.crime_type_other,
        hospital_type_other: incident_report.hospital_type_other,
        other_type_specify: incident_report.other_type_specify,
        last_fall_on: format_date(incident_report.last_fall_on),
        incident_date: format_date(incident_report.occurred_at),
        incident_time: format_time(incident_report.occurred_at),
        incident_date_certainty: incident_report.incident_date_certainty,
        incident_time_certainty: incident_report.incident_time_certainty,
        notified_on: format_datetime_date(incident_report.agency_notified_at),
        notified_person: incident_report.regional_center_notified_person,
        medical_treatment: incident_report.medical_treatment,
        treating_physician: incident_report.treating_physician,
        hospital_name: incident_report.hospital_name,
        perpetrator_relationship: incident_report.perpetrator_relationship,
        location_kind: incident_report.location_kind,
        location: plain(incident_report.location),
        other_custodian_name: incident_report.other_custodian_name,
        other_custodian_address: incident_report.other_custodian_address,
        other_custodian_city_zip: incident_report.other_custodian_city_zip,
        other_custodian_phone: incident_report.other_custodian_phone,
        vendor_name: company.name,
        vendor_type: company.vendor_type,
        vendor_licensed: company.vendor_licensed,
        vendor_phone: company.contact&.resolved_primary_phone&.number,
        vendor_number: company.vendor_number,
        ccl_contacted: incident_report.ccl_contacted,
        ccl_contacted_on: format_date(incident_report.ccl_contacted_on),
        ccl_contact_name: incident_report.ccl_contact_name,
        cps_contacted: incident_report.cps_contacted,
        cps_contacted_on: format_date(incident_report.cps_contacted_on),
        cps_contact_name: incident_report.cps_contact_name,
        parent_guardian_contacted: incident_report.parent_guardian_contacted,
        parent_guardian_contacted_on: format_date(incident_report.parent_guardian_contacted_on),
        parent_guardian_contact_name: incident_report.parent_guardian_contact_name,
        police_contacted: incident_report.police_contacted,
        police_contacted_on: format_date(incident_report.police_contacted_on),
        police_contact_name: incident_report.police_contact_name,
        police_badge: incident_report.police_badge,
        dhs_contacted: incident_report.dhs_contacted,
        dhs_contacted_on: format_date(incident_report.dhs_contacted_on),
        dhs_contact_name: incident_report.dhs_contact_name,
        aps_contacted: incident_report.aps_contacted,
        aps_contacted_on: format_date(incident_report.aps_contacted_on),
        aps_contact_name: incident_report.aps_contact_name,
        ltco_contacted: incident_report.ltco_contacted,
        ltco_contacted_on: format_date(incident_report.ltco_contacted_on),
        ltco_contact_name: incident_report.ltco_contact_name,
        other_agency_contacted: incident_report.other_agency_contacted,
        other_agency_label: incident_report.other_agency_label,
        other_agency_contacted_on: format_date(incident_report.other_agency_contacted_on),
        other_agency_contact_name: incident_report.other_agency_contact_name,
        description: plain(incident_report.description),
        individual_priority: incident_report.individual_priority,
        immediate_action: incident_report.immediate_action,
        prevention_plan: incident_report.prevention_plan,
        witnesses: incident_report.witnesses,
        optional_comments: incident_report.optional_comments,
        reporting_person: [incident_report.reporting_person_name, incident_report.reporting_person_phone].compact_blank.join(" "),
        signature_text: incident_report.signature_text,
        signed_on: format_date(incident_report.signed_on),
        regional_center_name: incident_report.regional_center&.name,
      }
    end

    private

    attr_reader :incident_report, :company

    def format_date(value)
      return if value.blank?

      value.to_date.strftime("%m/%d/%Y")
    end

    def format_date_text(value)
      return if value.blank?

      Date.parse(value.to_s).strftime("%m/%d/%Y")
    rescue Date::Error
      value.to_s
    end

    def format_datetime_date(value)
      return if value.blank?

      value.in_time_zone.strftime("%m/%d/%Y")
    end

    def format_time(value)
      return if value.blank?

      value.in_time_zone.strftime("%I:%M %p")
    end

    def plain(value)
      value.to_s.gsub(/<[^>]*>/, " ").gsub("&nbsp;", " ").squish.presence
    end
  end
end
