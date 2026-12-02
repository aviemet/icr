module DocumentActions
  extend ActiveSupport::Concern

  def create
    document = build_document
    authorize document, :create?
    Documents::Attach.create!(document: document, file: uploaded_document_file, uploaded_by: current_user)
    redirect_after_document_change
  rescue ActiveRecord::RecordInvalid
    redirect_after_document_change(alert: I18n.t("documents.invalid"))
  end

  def destroy
    authorize current_document, :destroy?
    current_document.destroy!
    redirect_after_document_change
  end

  def create_version
    authorize current_document, :update?
    Documents::Attach.append!(document: current_document, file: uploaded_document_file, uploaded_by: current_user)
    redirect_after_document_change
  rescue ActiveRecord::RecordInvalid
    redirect_after_document_change(alert: I18n.t("documents.invalid"))
  end

  private

  def build_document
    documentable.documents.build(
      category_id: document_category_id,
      title: document_title.presence || "Document",
    )
  end

  def current_document
    @current_document ||= documentable.documents.find(params.expect(:id))
  end

  def uploaded_document_file
    raw = params[:document]
    return raw if raw.is_a?(ActionDispatch::Http::UploadedFile)

    params.dig(:document, :file)
  end

  def document_category_id
    raw = params[:document]
    return if raw.is_a?(ActionDispatch::Http::UploadedFile)

    params.dig(:document, :category_id).presence
  end

  def document_title
    file = uploaded_document_file
    return unless file.respond_to?(:original_filename)

    file.original_filename
  end
end
