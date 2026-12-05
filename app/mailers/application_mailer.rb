class ApplicationMailer < ActionMailer::Base
  default from: -> { default_from_address }
  layout "mailer"

  private

  def default_from_address
    address = ENV["MAILER_FROM"].presence || devise_sender.presence || noreply_address
    email_address_with_name(address, Setting.company_name)
  end

  def devise_sender
    return if defined?(Devise).nil?

    Devise.mailer_sender.to_s.presence
  end

  def noreply_address
    host = ActionMailer::Base.default_url_options[:host].presence || "localhost"
    "noreply@#{host}"
  end
end
