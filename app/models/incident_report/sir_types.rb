class IncidentReport
  module SirTypes
    def self.keys
      IncidentReports::SirForm.current.type_keys
    end

    def self.category_name_for(keys, form: IncidentReports::SirForm.current)
      form.category_name_for(keys)
    end
  end
end
