class NotificationMailer < ApplicationMailer
  def alert
    @notification = params[:notification]
    @user = @notification.user
    @critical = @notification.severity == "critical"

    mail(
      to: @user.email,
      subject: I18n.t("medications.notifications.email_subject", company: Setting.company_name),
    )
  end
end
