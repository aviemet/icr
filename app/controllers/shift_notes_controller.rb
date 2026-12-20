class ShiftNotesController < ApplicationController
  before_action :set_shift

  # @route GET /shifts/:shift_id/note (shift_note)
  def show
    shift_note = @shift.shift_note || @shift.build_shift_note(status: "draft")
    authorize shift_note

    if shift_note.persisted? && @shift.employee_id != current_user.person&.employee&.id
      SensitiveAccessEvent.record!(
        user: current_user,
        action: "shift_note_show",
        record: shift_note,
        request: request,
      )
    end

    respond_to do |format|
      format.html do
        redirect_to shift_path(@shift)
      end
      format.json do
        render json: {
          shift_note: ShiftNoteSerializer.render(shift_note),
          can_edit: policy(shift_note).update?,
        }
      end
    end
  end

  # @route PATCH /shifts/:shift_id/note (shift_note)
  # @route PUT /shifts/:shift_id/note (shift_note)
  def update
    shift_note = @shift.shift_note || @shift.build_shift_note
    authorize shift_note

    shift_note.assign_attributes(shift_note_params)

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
    @shift = Shift.includes(:service_type, :shift_note, employee: :person, timesheet: :pay_period, calendar_event: { clients: :person })
      .find(params.expect(:shift_id))
  end

  def shift_note_params
    params.expect(shift_note: [:body, :status])
  end
end
