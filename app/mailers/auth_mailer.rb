# frozen_string_literal: true

class AuthMailer < ApplicationMailer
  def magic_link(user, raw_token)
    @user = user
    @url = consume_user_magic_link_url(token: raw_token)
    mail(to: user.email, subject: I18n.t("authentication.magic_link_subject"))
  end
end
