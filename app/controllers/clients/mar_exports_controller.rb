# frozen_string_literal: true

class Clients::MarExportsController < Clients::BaseController
  include ReportExportDelivery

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

    deliver_report_export(
      slug,
      params: { "client_id" => client.id, "date_range" => date_range },
      failure_path: client_path(client, tab: "medical", section: section),
    ) do
      SensitiveAccessEvent.record!(
        user: current_user, action: "mar_export", record: client, request:,
        metadata: { "slug" => slug, "start" => date_range["start"] },
      )
    end
  end
end
