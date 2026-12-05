# frozen_string_literal: true

class CreateAuthenticationSecurity < ActiveRecord::Migration[8.0]
  def change
    change_table :users, bulk: true do |t|
      t.boolean :force_password_reset, null: false, default: false
      t.datetime :two_factor_grace_started_at
    end

    create_table :user_sessions, id: :uuid do |t|
      t.references :user, null: false, foreign_key: true, type: :uuid
      t.string :token_digest, null: false
      t.string :ip
      t.string :user_agent
      t.string :device_label
      t.datetime :last_seen_at, null: false
      t.datetime :revoked_at
      t.string :revoked_reason
      t.timestamps
    end

    add_index :user_sessions, :token_digest, unique: true
    add_index :user_sessions, [:user_id, :revoked_at]

    create_table :authentication_events, id: :uuid do |t|
      t.references :user, null: false, foreign_key: true, type: :uuid
      t.references :user_session, null: true, foreign_key: true, type: :uuid
      t.string :event, null: false
      t.string :ip
      t.string :user_agent
      t.jsonb :metadata, null: false, default: {}
      t.timestamps
    end

    add_index :authentication_events, [:user_id, :created_at]
    add_index :authentication_events, :event

    create_table :webauthn_credentials, id: :uuid do |t|
      t.references :user, null: false, foreign_key: true, type: :uuid
      t.string :external_id, null: false
      t.text :public_key, null: false
      t.bigint :sign_count, null: false, default: 0
      t.string :nickname, null: false
      t.string :authenticator_type, null: false
      t.string :usage, null: false
      t.timestamps
    end

    add_index :webauthn_credentials, :external_id, unique: true
    add_index :webauthn_credentials, [:user_id, :usage]

    create_table :totp_credentials, id: :uuid do |t|
      t.references :user, null: false, foreign_key: true, type: :uuid, index: { unique: true }
      t.text :secret_ciphertext, null: false
      t.datetime :confirmed_at
      t.datetime :last_used_at
      t.timestamps
    end

    create_table :two_factor_recovery_codes, id: :uuid do |t|
      t.references :user, null: false, foreign_key: true, type: :uuid
      t.string :code_digest, null: false
      t.datetime :consumed_at
      t.timestamps
    end

    add_index :two_factor_recovery_codes, [:user_id, :consumed_at]

    create_table :magic_link_tokens, id: :uuid do |t|
      t.references :user, null: false, foreign_key: true, type: :uuid
      t.string :token_digest, null: false
      t.datetime :expires_at, null: false
      t.datetime :consumed_at
      t.string :ip
      t.string :user_agent
      t.timestamps
    end

    add_index :magic_link_tokens, :token_digest, unique: true
  end
end
