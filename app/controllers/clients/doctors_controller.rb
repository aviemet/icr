class Clients::DoctorsController < Clients::BaseController
  strong_params :doctor, permit: [
    :specialty, :npi, :practice_name, :notes,
    person_attributes: [
      :id, :first_name, :last_name, :middle_name, :nick_name, :dob, :characteristics,
      contact_attributes: [
        :id,
        phones_attributes: [:id, :name, :number, :extension, :notes, :category_id, :_destroy],
      ],
    ],
  ]
  strong_params :doctors_client, permit: [:doctor_id, :notes]

  # @route POST /clients/:client_slug/doctors (client_doctors)
  def create
    authorize_client_update!
    doctor = resolve_doctor!
    doctors_client = client.doctors_clients.find_or_initialize_by(doctor_id: doctor.id)
    doctors_client.notes = doctors_client_params[:notes] if doctors_client_params.key?(:notes)
    doctors_client.save!
    redirect_to_client_tab("medical")
  end

  # @route DELETE /clients/:client_slug/doctors/:id (client_doctor)
  def destroy
    authorize_client_update!
    doctor = client.doctors.friendly.find(params.expect(:id))
    client.doctors_clients.find_by!(doctor_id: doctor.id).destroy!
    redirect_to_client_tab("medical")
  end

  private

  def resolve_doctor!
    doctor_id = doctors_client_params[:doctor_id].presence
    return Doctor.find(doctor_id) if doctor_id.present? && doctor_id != "new"

    doctor = Doctor.new
    authorize doctor, :create?
    doctor.assign_attributes(doctor_params)
    doctor.save!
    doctor
  end
end
