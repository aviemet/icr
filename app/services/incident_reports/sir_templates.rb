module IncidentReports
  module SirTemplates
    REGISTRY = {
      "rceb" => SirTemplates::Rceb,
    }.freeze

    def self.for_code(code)
      REGISTRY[code.to_s]
    end

    def self.registered?(code)
      REGISTRY.key?(code.to_s)
    end
  end
end
