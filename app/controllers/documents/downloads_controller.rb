class Documents::DownloadsController < ApplicationController
  # @route GET /documents/:id/download (document_download)
  def show
    document = Document.includes(document_versions: { file_attachment: :blob }).find(params.expect(:id))
    authorize document, :download?
    version = document.current_version
    raise ActiveRecord::RecordNotFound if version.nil?

    stream(version)
  end

  # @route GET /documents/:document_id/versions/:id/download (document_version_download)
  def version
    document = Document.find(params.expect(:document_id))
    authorize document, :download?
    version = document.document_versions.find(params.expect(:id))
    stream(version)
  end

  private

  def stream(version)
    payload = Documents::Stream.call(version: version, user: current_user, request: request)
    send_data(
      payload.fetch(:data),
      filename: payload.fetch(:filename),
      type: payload.fetch(:type),
      disposition: "attachment",
    )
  end
end
