# == Schema Information
#
# Table name: document_versions
#
#  id             :uuid             not null, primary key
#  version_number :integer          not null
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  document_id    :uuid             not null
#  uploaded_by_id :uuid
#
# Indexes
#
#  index_document_versions_on_document_id                     (document_id)
#  index_document_versions_on_document_id_and_version_number  (document_id,version_number) UNIQUE
#  index_document_versions_on_uploaded_by_id                  (uploaded_by_id)
#
# Foreign Keys
#
#  fk_rails_...  (document_id => documents.id)
#  fk_rails_...  (uploaded_by_id => users.id)
#
class DocumentVersionSerializer < ApplicationSerializer
  include Persisted

  attributes :version_number

  type :string, optional: false
  def filename
    return "" unless @object.file.attached?

    @object.file.filename.to_s
  end

  type :string, optional: false
  def content_type
    return "" unless @object.file.attached?

    @object.file.content_type.to_s
  end

  type :number, optional: false
  def byte_size
    return 0 unless @object.file.attached?

    @object.file.byte_size
  end

  type :string, optional: false
  def download_url
    return "" unless @object.persisted? && @object.document_id.present?

    Rails.application.routes.url_helpers.document_version_download_path(@object.document_id, @object)
  end
end
