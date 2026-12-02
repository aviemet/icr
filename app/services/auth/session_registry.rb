# frozen_string_literal: true

module Auth
  class SessionRegistry
    SESSION_KEY = :auth_session_token

    def self.start!(user:, request:, warden_session:, record_event: true)
      record, raw_token = UserSession.start!(user: user, request: request)
      warden_session[SESSION_KEY] = raw_token
      if record_event
        AuthenticationEvent.record!(
          user: user,
          event: "sign_in",
          request: request,
          user_session: record,
        )
      end
      record
    end

    def self.current(warden_session)
      raw = warden_session&.[](SESSION_KEY)
      UserSession.find_active_by_raw_token(raw)
    end

    def self.enforce!(user:, warden_session:, request:)
      raw = warden_session&.[](SESSION_KEY)
      if raw.blank?
        start!(user: user, request: request, warden_session: warden_session, record_event: false)
        return :ok
      end

      record = UserSession.find_by(token_digest: UserSession.digest(raw))
      return :invalid if record.blank? || !record.active? || record.user_id != user.id

      record.touch_seen!
      record.update_columns(ip: request.remote_ip) if record.ip != request.remote_ip # rubocop:disable Rails/SkipsModelValidations
      :ok
    end

    def self.revoke_current!(user:, warden_session:, request:, reason: "sign_out")
      record = current(warden_session)
      if record&.user_id == user.id
        record.revoke!(reason: reason)
        AuthenticationEvent.record!(
          user: user,
          event: reason == "sign_out" ? "sign_out" : "session_revoked",
          request: request,
          user_session: record,
          metadata: { reason: reason },
        )
      end
      warden_session.delete(SESSION_KEY)
    end

    def self.revoke!(session_record, request:, reason: "revoked", actor: nil)
      session_record.revoke!(reason: reason)
      AuthenticationEvent.record!(
        user: session_record.user,
        event: "session_revoked",
        request: request,
        user_session: session_record,
        metadata: { reason: reason, actor_id: actor&.id }.compact,
      )
    end

    def self.revoke_all_for!(user, request:, reason: "revoke_all", except_id: nil, actor: nil)
      scope = user.user_sessions.active
      scope = scope.where.not(id: except_id) if except_id.present?
      scope.find_each do |record|
        revoke!(record, request: request, reason: reason, actor: actor)
      end
    end
  end
end
