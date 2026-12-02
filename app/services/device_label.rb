# frozen_string_literal: true

class DeviceLabel
  def self.from_user_agent(user_agent)
    ua = user_agent.to_s
    return "Unknown device" if ua.blank?

    browser = if ua.match?(%r{Edg/})
                "Edge"
              elsif ua.match?(%r{Chrome/}) && !ua.match?(%r{Edg/})
                "Chrome"
              elsif ua.match?(%r{Firefox/})
                "Firefox"
              elsif ua.match?(%r{Safari/}) && !ua.match?(%r{Chrome/})
                "Safari"
              else
                "Browser"
              end

    os = case ua
         when /iPhone|iPad/
           "iOS"
         when /Android/
           "Android"
         when /Mac OS X/
           "macOS"
         when /Windows/
           "Windows"
         when /Linux/
           "Linux"
         else
           "Unknown OS"
         end

    "#{browser} on #{os}"
  end
end
