# frozen_string_literal: true

class Users::MagicLinksController < ApplicationController
  skip_before_action :authenticate_user!
  skip_before_action :enforce_registered_session!
  skip_before_action :enforce_force_password_reset!
  skip_before_action :enforce_two_factor_enrollment!

  # @route GET /login/magic_link/:token (consume_user_magic_link)
  def show
    record = MagicLinkToken.consume!(params[:token])
    if record.blank?
      redirect_to new_user_session_path, alert: I18n.t("authentication.magic_link_invalid")
      return
    end

    user = record.user
    AuthenticationEvent.record!(
      user: user,
      event: "magic_link_consumed",
      request: request,
      user_session: nil,
    )

    if Auth::TwoFactor.challenge_needed_after_magic_link?(user)
      session[:pending_login_user_id] = user.id
      session[:pending_login_email] = user.email
      session[:login_step] = "two_factor"
      session[:pending_two_factor_methods] = %w[totp webauthn recovery].select { |method|
        case method
        when "totp" then user.totp_credential&.confirmed?
        when "webauthn" then user.webauthn_credentials.second_factor.exists?
        when "recovery" then user.two_factor_recovery_codes.unused.exists?
        end
      }
      redirect_to new_user_session_path
      return
    end

    sign_in(:user, user)
    Auth::SessionRegistry.start!(user: user, request: request, warden_session: session)
    redirect_to after_sign_in_path_for(user)
  end

  # @route POST /login/magic_link (user_magic_link)
  def create
    email = params.require(:email).to_s.strip.downcase
    user = User.find_by(email: email)

    if user && !rate_limited?(email)
      raw = MagicLinkToken.issue!(user: user, request: request)
      AuthenticationEvent.record!(user: user, event: "magic_link_requested", request: request)
      AuthMailer.magic_link(user, raw).deliver_later
    end

    redirect_to new_user_session_path, notice: I18n.t("authentication.magic_link_sent")
  end

  private

  def rate_limited?(email)
    key = "magic_link:#{email}:#{request.remote_ip}"
    count = Rails.cache.read(key).to_i
    if count >= 5
      true
    else
      Rails.cache.write(key, count + 1, expires_in: 15.minutes)
      false
    end
  end
end
