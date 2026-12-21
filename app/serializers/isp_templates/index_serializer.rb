class IspTemplates::IndexSerializer < IspTemplateSerializer
  include Persisted

  has_many :isp_template_objectives, serializer: IspTemplateObjectives::PersistedSerializer

  type :number, optional: false
  def client_isps_count
    @object.client_isps.size
  end
end
