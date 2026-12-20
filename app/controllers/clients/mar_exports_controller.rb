# frozen_string_literal: true

class Clients::MarExportsController < Clients::BaseController
  LEDGER_DEFAULT_DAYS = 90

  require_feature :medication_administration

  # @route GET /clients/:slug/mar_pdf (mar_pdf_client)
  def show
    authorize Mar::Administration, :index?
    month = Mar::MonthBoard.parse_month(params[:month])
    export("client-mar-monthly", "mar", { "start" => month.iso8601, "end" => month.end_of_month.iso8601 })
  end

  # @route GET /clients/:slug/controlled_ledger_pdf (controlled_ledger_pdf_client)
  def controlled_ledger
    authorize Mar::InventoryEntry, :index?
    today = Mar.time_zone.today
    export("client-controlled-ledger", "controlled", {
      "start" => parse_date(params[:start], today - LEDGER_DEFAULT_DAYS).iso8601,
      "end" => parse_date(params[:end], today).iso8601,
    })
  end

  private

  def parse_date(value, fallback)
    value.present? ? Date.iso8601(value.to_s) : fallback
  rescue Date::Error
    fallback
  end

  def export(slug, section, date_range)
    raise Pundit::NotAuthorizedError unless Mar::Access.new(current_user).view?(client)

    report_request = Reports::SyncExport.call(
      definition_slug: slug,
      user: current_user,
      params: { "client_id" => client.id, "date_range" => date_range },
    )

    unless report_request.status == "complete" && report_request.file.attached?
      redirect_to_client_tab("medical", section:, alert: t("reports.export_failed"))
      return
    end

    report_request.record_download!(user: current_user, request:)
    SensitiveAccessEvent.record!(
      user: current_user, action: "mar_export", record: client, request:,
      metadata: { "slug" => slug, "start" => date_range["start"] },
    )
    send_data(
      report_request.file.download,
      filename: report_request.file.filename.to_s,
      type: report_request.file.content_type,
      disposition: "attachment",
    )
  end
end
