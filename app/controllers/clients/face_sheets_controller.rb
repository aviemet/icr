# frozen_string_literal: true

class Clients::FaceSheetsController < Clients::BaseController
  include ReportExportDelivery

  # @route GET /clients/:slug/face_sheet (face_sheet_client)
  def show
    deliver_report_export("client-face-sheet", params: { "client_id" => client.id }, failure_path: client_path(client))
  end
end
