class ScheduleMailer < ApplicationMailer
  def scheduling_alert
    @attendant_name = params[:attendant_name]
    @shift_window = params[:shift_window]
    @alert_kinds = Array(params[:alert_kinds])
    @explanation = params[:explanation]
    @schedule_url = params[:schedule_url]
    @client_names = Array(params[:client_names])

    mail(
      to: params[:user].email,
      subject: I18n.t(
        "schedule_mailer.scheduling_alert.subject",
        attendant: @attendant_name,
        kinds: @alert_kinds.map { |kind| I18n.t("schedule_mailer.scheduling_alert.kinds.#{kind}") }.to_sentence,
      ),
    )
  end
end
