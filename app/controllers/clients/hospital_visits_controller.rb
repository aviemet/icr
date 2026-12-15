class Clients::HospitalVisitsController < Clients::BaseController
  include NestedTabCrud

  expose :hospital_visit, model: Client::HospitalVisit, scope: -> { client.hospital_visits }

  strong_params :hospital_visit, permit: [
    :doctor_id, :incident_report_id, :hospital_name, :admitted_at, :discharged_at, :reason, :notes,
  ]

  # @route POST /clients/:client_slug/hospital_visits (client_hospital_visits)
  def create
    nested_tab_create
  end

  # @route PATCH /clients/:client_slug/hospital_visits/:id (client_hospital_visit)
  # @route PUT /clients/:client_slug/hospital_visits/:id (client_hospital_visit)
  def update
    nested_tab_update
  end

  # @route DELETE /clients/:client_slug/hospital_visits/:id (client_hospital_visit)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    hospital_visit
  end

  def nested_tab_params
    hospital_visit_params
  end

  def nested_tab_path
    client_path(client, tab: "medical", section: "hospital_visits")
  end

  def authorize_nested_owner_update!
    authorize_client_update!
  end
end
