# frozen_string_literal: true

module Auth
  module WebauthnConfig
    module_function

    def relying_party
      WebAuthn::RelyingParty.new(
        allowed_origins: [origin],
        name: Setting.company_name.presence || "FeroCare",
        id: rp_id,
      )
    end

    def origin
      host = ENV.fetch("APP_HOST", nil).presence ||
        Rails.application.routes.default_url_options[:host].presence ||
        "localhost"
      protocol = Rails.env.local? ? "http" : "https"
      port = Rails.application.routes.default_url_options[:port] || ENV.fetch("PORT", nil)
      if host.include?("://")
        host
      elsif port.present? && (Rails.env.local?)
        "#{protocol}://#{host}:#{port}"
      else
        "#{protocol}://#{host}"
      end
    end

    def rp_id
      uri = URI.parse(origin)
      uri.host.presence || "localhost"
    end
  end
end
