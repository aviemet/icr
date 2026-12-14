class IncidentReports::SirForms::AgencySerializer < BaseSerializer
  type :string
  def key
    @object["key"]
  end

  type :string
  def label
    @object["label"]
  end

  type :string
  def contacted
    @object["contacted"]
  end

  type :string
  def contacted_on
    @object["contacted_on"]
  end

  type :string
  def contact_name
    @object["contact_name"]
  end

  has_many :extra_fields, serializer: IncidentReports::SirForms::AgencyFieldSerializer do
    Array(@object["extra_fields"])
  end
end
