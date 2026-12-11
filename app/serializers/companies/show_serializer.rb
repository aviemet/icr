class Companies::ShowSerializer < Companies::PersistedSerializer
  has_one :contact, serializer: Contacts::PersistedSerializer

  type :string, optional: true
  def sir_template_revision
    company_center = @object.regional_center
    template = IncidentReports::SirTemplates.for_code(company_center&.code)
    return @object.sir_template_override_revision if @object.sir_template_override.attached? && @object.sir_template_override_code == company_center&.code

    template ? template::REVISION : nil
  end

  type :boolean
  def sir_template_override_attached # rubocop:disable Naming/PredicateMethod
    @object.sir_template_override.attached?
  end

  type :string, optional: true
  def square_logo_url
    return unless @object.square_logo.attached?

    Rails.application.routes.url_helpers.rails_blob_path(
      @object.square_logo,
      only_path: true,
    )
  end

  type :string, optional: true
  def banner_logo_url
    return unless @object.banner_logo.attached?

    Rails.application.routes.url_helpers.rails_blob_path(
      @object.banner_logo,
      only_path: true,
    )
  end
end
