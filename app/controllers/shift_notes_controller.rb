class ShiftNotesController < ApplicationController
  before_action :set_shift

  # @route GET /shifts/:shift_id/note (shift_note)
  def show
    payload = Shifts::NotesPayload.new(@shift, user: current_user)
    notes = payload.call
    raise Pundit::NotAuthorizedError if notes.empty?

    record_note_access(payload.viewed_notes)

    respond_to do |format|
      format.html do
        redirect_to shift_path(@shift)
      end
      format.json do
        render json: { notes: notes }
      end
    end
  end

  # @route PATCH /shifts/:shift_id/note (shift_note)
  # @route PUT /shifts/:shift_id/note (shift_note)
  def update
    shift_note = note_for_update
    authorize shift_note

    shift_note.assign_attributes(shift_note_params.except(:client_id))

    respond_to do |format|
      format.html do
        if shift_note.save
          flash_key = shift_note.submitted? ? "shifts.notes.submitted" : "shifts.notes.saved"
          redirect_to shift_path(@shift), notice: I18n.t(flash_key)
        else
          redirect_to shift_path(@shift), inertia: { errors: shift_note.errors }
        end
      end
      format.json do
        if shift_note.save
          render json: { shift_note: ShiftNoteSerializer.render(shift_note) }
        else
          render json: { errors: shift_note.errors }, status: :unprocessable_content
        end
      end
    end
  end

  private

  def set_shift
    @shift = Shift.includes(:service_type, :shift_notes, employee: :person, timesheet: :pay_period, calendar_event: { clients: :person })
      .find(params.expect(:shift_id))
  end

  def note_for_update
    client_id = requested_client_id
    @shift.shift_notes.find { |note| note.client_id == client_id } ||
      @shift.shift_notes.build(client_id: client_id, status: "draft")
  end

  def requested_client_id
    requested = shift_note_params[:client_id].presence
    return requested if requested.present?

    client_ids = @shift.note_client_ids
    client_ids.one? ? client_ids.first : nil
  end

  def record_note_access(notes)
    return if @shift.employee_id.present? && @shift.employee_id == current_user.person&.employee&.id

    notes.each do |note|
      SensitiveAccessEvent.record!(
        user: current_user,
        action: "shift_note_show",
        record: note,
        request: request,
      )
    end
  end

  def shift_note_params
    params.expect(shift_note: [:client_id, :body, :client_response, :concern_reported, :follow_up_notes, :status, :attestation])
  end
end
