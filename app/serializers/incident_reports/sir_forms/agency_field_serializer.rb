class IncidentReports::SirForms::AgencyFieldSerializer < BaseSerializer
  type :string
  def key
    @object["key"]
  end

  type :string
  def label
    @object["label"]
  end
end
