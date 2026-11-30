class Companies::ShowSerializer < Companies::PersistedSerializer
  has_one :contact, serializer: Contacts::PersistedSerializer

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
