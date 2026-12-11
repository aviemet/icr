class IncidentReport
  module SirTypes
    GROUPS = {
      "abuse" => {
        category: "Suspected Abuse/Exploitation",
        keys: %w[
          abuse_physical
          abuse_sexual
          abuse_financial
          abuse_verbal_emotional
          abuse_exploitation
          abuse_isolation
          abuse_restraint
        ],
      },
      "injury" => {
        category: "Serious Injury/Accident",
        keys: %w[
          injury_laceration
          injury_puncture
          injury_fracture
          injury_dislocation
          injury_bite
          injury_bruising
          injury_medication_error
          injury_medication_reaction
          injury_burn
          injury_seizure
          injury_aggressive_contact
          injury_unknown_origin
          injury_behavior_episode
          injury_pressure
          injury_head
          injury_other
        ],
      },
      "crime" => {
        category: "Victim of a Crime",
        keys: %w[
          crime_robbery
          crime_aggravated_assault
          crime_burglary
          crime_rape
          crime_simple_assault
          crime_battery
          crime_fraud
          crime_identity_theft
          crime_homicide
          crime_human_trafficking
          crime_stalking
          crime_hate
          crime_larceny
          crime_other
        ],
      },
      "neglect" => {
        category: "Suspected Neglect",
        keys: %w[
          neglect_hygiene
          neglect_malnutrition
          neglect_medical_care
          neglect_safety_hazards
          neglect_falls
          neglect_reasonable_care
          neglect_abandonment
        ],
      },
      "hospital" => {
        category: "Hospitalizations",
        keys: %w[
          hospital_respiratory
          hospital_seizure
          hospital_cardiac
          hospital_infection
          hospital_diabetes
          hospital_wound
          hospital_nutrition
          hospital_bowel
          hospital_nutrition_alt
          hospital_er_five_days
          hospital_er_emergency
          hospital_other
          hospital_psych
        ],
      },
      "universal" => {
        category: nil,
        keys: %w[
          missing_person
          death
        ],
      },
      "other" => {
        category: "Other",
        keys: %w[
          other_rights
          other_disease
          other_fire
          other_suicide
          other_property
          other_sexual
          other_absence
          other_restraint
          other_aggression_self
          other_aggression_consumer
          other_aggression_staff
          other_aggression_from_consumer
          other_unlisted
        ],
      },
    }.freeze

    CATEGORY_FOR_KEY = GROUPS.each_with_object({}) do |(_group, config), memo|
      config[:keys].each do |key|
        memo[key] = case key
                    when "missing_person" then "Unauthorized Absence"
                    when "death" then "Death"
                    else config[:category]
                    end
      end
    end.freeze

    KEYS = CATEGORY_FOR_KEY.keys.freeze

    def self.category_name_for(keys)
      Array(keys).filter_map { |key| CATEGORY_FOR_KEY[key.to_s] }.first
    end
  end
end
