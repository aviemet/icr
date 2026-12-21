class IspTemplates::OptionsSerializer < IspTemplateSerializer
  include Persisted

  has_many :isp_template_objectives, serializer: IspTemplateObjectives::PersistedSerializer
end
