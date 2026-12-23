class IncidentReports::ShowSerializer < IncidentReports::PersistedSerializer
  has_many :hospital_visits, serializer: Client::HospitalVisits::PersistedSerializer
  belongs_to :doctor, serializer: Doctors::PersistedSerializer
  belongs_to :client, serializer: Clients::PersistedSerializer
  belongs_to :regional_center, serializer: RegionalCenters::OptionsSerializer, optional: true

  has_one :sir_form, serializer: IncidentReports::SirFormSerializer do
    @object.sir_form
  end

  type "Array<{ label: string, href: string }>"
  def sir_exports
    return [] if @object.fir?

    helpers = Rails.application.routes.url_helpers
    centers = []
    primary = @object.regional_center || @object.client&.regional_center || Company.instance.regional_center
    centers << primary if primary
    client_center = @object.client&.regional_center
    company_center = Company.instance.regional_center
    if client_center && company_center && client_center.id != company_center.id
      centers << client_center if IncidentReports::SirTemplates.registered?(client_center.code)
      centers << company_center if IncidentReports::SirTemplates.registered?(company_center.code)
    end
    centers.compact.uniq(&:id).map do |center|
      {
        label: center.name,
        href: helpers.sir_export_incident_report_path(@object, regional_center_id: center.id),
      }
    end
  end
end
