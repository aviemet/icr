class IncidentReports::SirForms::OptionSerializer < BaseSerializer
  type :string
  def value
    @object["value"]
  end

  type :string
  def label
    @object["label"]
  end
end
