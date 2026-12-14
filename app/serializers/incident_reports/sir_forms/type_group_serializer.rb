class IncidentReports::SirForms::TypeGroupSerializer < BaseSerializer
  type :string
  def key
    @object["key"]
  end

  type :string
  def label
    @object["label"]
  end

  has_many :catalog_options, as: :options, serializer: IncidentReports::SirForms::OptionSerializer do
    Array(@object["options"])
  end
end
