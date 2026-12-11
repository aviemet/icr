module IncidentReports
  module SirTemplates
    class Rceb
      REVISION = "3.19.26".freeze
      SOURCE_FILENAME = "SIR-Form-3.19.26.docx".freeze
      PASSWORD = "sir".freeze
      TEMPLATE_PATH = Rails.root.join("lib/incident_reports/sir_templates/rceb/template.docx")
      SOURCE_PATH = Rails.root.join("lib/incident_reports/sir_templates/rceb/source.docx")

      CHECKBOXES = {
        2 => ->(payload) { payload[:client_sex] == "male" },
        3 => ->(payload) { payload[:client_sex] == "female" },
        4 => ->(payload) { payload[:client_sex] == "other" },
        9 => "abuse_physical",
        10 => "abuse_sexual",
        11 => "abuse_financial",
        12 => "abuse_verbal_emotional",
        13 => "abuse_exploitation",
        14 => "abuse_isolation",
        15 => "abuse_restraint",
        16 => "injury_laceration",
        17 => "injury_puncture",
        18 => "injury_fracture",
        19 => "injury_dislocation",
        20 => "injury_bite",
        21 => "injury_bruising",
        22 => "injury_medication_error",
        23 => "injury_medication_reaction",
        24 => "injury_burn",
        25 => "injury_seizure",
        26 => "injury_aggressive_contact",
        27 => "injury_unknown_origin",
        28 => "injury_behavior_episode",
        29 => "injury_pressure",
        30 => "injury_head",
        31 => "injury_other",
        33 => "crime_robbery",
        34 => "crime_aggravated_assault",
        35 => "crime_burglary",
        36 => "crime_rape",
        37 => "crime_simple_assault",
        38 => "crime_battery",
        39 => "crime_fraud",
        40 => "crime_identity_theft",
        41 => "crime_homicide",
        42 => "crime_human_trafficking",
        43 => "crime_stalking",
        44 => "crime_hate",
        45 => "crime_larceny",
        46 => "crime_other",
        48 => "neglect_hygiene",
        49 => "neglect_malnutrition",
        50 => "neglect_medical_care",
        51 => "neglect_safety_hazards",
        52 => "neglect_falls",
        54 => "neglect_reasonable_care",
        55 => "neglect_abandonment",
        56 => "hospital_respiratory",
        57 => "hospital_seizure",
        58 => "hospital_cardiac",
        59 => "hospital_infection",
        60 => "hospital_diabetes",
        61 => "hospital_wound",
        62 => "hospital_nutrition",
        63 => "hospital_bowel",
        64 => "hospital_nutrition_alt",
        65 => "hospital_er_five_days",
        66 => "hospital_er_emergency",
        67 => "hospital_other",
        69 => "hospital_psych",
        70 => "missing_person",
        71 => "death",
        72 => "other_rights",
        73 => "other_disease",
        74 => "other_fire",
        75 => "other_suicide",
        76 => "other_property",
        77 => "other_sexual",
        78 => "other_absence",
        79 => "other_restraint",
        80 => "other_aggression_self",
        81 => "other_aggression_consumer",
        82 => "other_aggression_staff",
        83 => "other_aggression_from_consumer",
        84 => "other_unlisted",
        87 => ->(payload) { payload[:incident_date_certainty] == "definitive" },
        88 => ->(payload) { payload[:incident_date_certainty] == "approximate" },
        92 => ->(payload) { payload[:incident_time_certainty] == "definitive" },
        93 => ->(payload) { payload[:incident_time_certainty] == "approximate" },
        97 => ->(payload) { payload[:perpetrator_relationship] == "unknown" },
        98 => ->(payload) { payload[:perpetrator_relationship] == "self" },
        99 => ->(payload) { payload[:perpetrator_relationship] == "vendor_employee" },
        100 => ->(payload) { payload[:perpetrator_relationship] == "non_vendor" },
        101 => ->(payload) { payload[:perpetrator_relationship] == "another_consumer" },
        102 => ->(payload) { payload[:perpetrator_relationship] == "relative" },
        103 => ->(payload) { payload[:perpetrator_relationship] == "known_individual" },
        104 => ->(payload) { payload[:perpetrator_relationship] == "not_applicable" },
        105 => ->(payload) { payload[:location_kind] == "psychiatric_treatment_center" },
        106 => ->(payload) { payload[:location_kind] == "snf_hospital" },
        107 => ->(payload) { payload[:location_kind] == "consumer_residence" },
        108 => ->(payload) { payload[:location_kind] == "other" },
        110 => ->(payload) { payload[:location_kind] == "job_site" },
        111 => ->(payload) { payload[:location_kind] == "community_setting" },
        112 => ->(payload) { payload[:location_kind] == "day_program" },
        113 => ->(payload) { payload[:location_kind] == "in_transit" },
        114 => ->(payload) { payload[:vendor_licensed] == true },
        115 => ->(payload) { payload[:vendor_licensed] != true },
        120 => ->(payload) { payload[:ccl_contacted] == true },
        123 => ->(payload) { payload[:cps_contacted] == true },
        126 => ->(payload) { payload[:parent_guardian_contacted] == true },
        128 => ->(payload) { payload[:police_contacted] == true },
        132 => ->(payload) { payload[:dhs_contacted] == true },
        135 => ->(payload) { payload[:aps_contacted] == true },
        138 => ->(payload) { payload[:ltco_contacted] == true },
        141 => ->(payload) { payload[:other_agency_contacted] == true },
      }.freeze

      TEXTS = {
        0 => :client_name,
        1 => :client_dob,
        5 => :client_uci,
        6 => :report_date,
        7 => :client_address,
        8 => :case_manager_name,
        32 => :incident_type_other,
        47 => :crime_type_other,
        53 => :last_fall_on,
        68 => :hospital_type_other,
        85 => :other_type_specify,
        86 => :incident_date,
        89 => :notified_on,
        90 => :notified_person,
        91 => :incident_time,
        94 => :medical_treatment,
        95 => :treating_physician,
        96 => :hospital_name,
        109 => :location,
        116 => :other_custodian_name,
        117 => :other_custodian_address,
        118 => :other_custodian_city_zip,
        119 => :other_custodian_phone,
        121 => :ccl_contacted_on,
        122 => :ccl_contact_name,
        124 => :cps_contacted_on,
        125 => :cps_contact_name,
        127 => :parent_guardian_contacted_on,
        129 => :police_contacted_on,
        130 => :police_contact_name,
        131 => :police_badge,
        133 => :dhs_contacted_on,
        134 => :dhs_contact_name,
        136 => :aps_contacted_on,
        137 => :aps_contact_name,
        139 => :ltco_contacted_on,
        140 => :ltco_contact_name,
        142 => :other_agency_label,
        143 => :other_agency_contacted_on,
        144 => :other_agency_contact_name,
        145 => :description,
        146 => :individual_priority,
        147 => :immediate_action,
        148 => :prevention_plan,
        149 => :witnesses,
        150 => :optional_comments,
        151 => :reporting_person,
        152 => :signature_text,
        153 => :signed_on,
      }.freeze

      def self.shipped_bytes
        File.binread(TEMPLATE_PATH)
      end

      def self.sequence_for(bytes)
        DocxFields.sequence(bytes)
      end

      def self.fill(payload, template_bytes: shipped_bytes)
        checkbox_values = {}
        CHECKBOXES.each do |index, rule|
          checkbox_values[index] = if rule.respond_to?(:call)
                                     rule.call(payload)
                                   else
                                     Array(payload[:incident_types]).include?(rule)
                                   end
        end

        text_values = {}
        TEXTS.each do |index, key|
          text_values[index] = payload[key]
        end

        filled = DocxFields.new(template_bytes).fill(
          checkbox_values,
          text_values,
          {
            "Inclusive Community Resources" => payload[:vendor_name].to_s,
            "SLS" => payload[:vendor_type].presence || "SLS",
            "(510) 981-8115" => payload[:vendor_phone].to_s,
            "HB0446" => payload[:vendor_number].to_s,
          },
        )

        OfficeCrypto.encrypt(filled, PASSWORD, skeleton: File.binread(SOURCE_PATH))
      end
    end
  end
end
