# == Schema Information
#
# Table name: users
#
#  id                          :uuid             not null, primary key
#  active                      :boolean          default(TRUE), not null
#  confirmation_sent_at        :datetime
#  confirmation_token          :string
#  confirmed_at                :datetime
#  current_sign_in_at          :datetime
#  current_sign_in_ip          :string
#  email                       :string           not null
#  encrypted_password          :string           not null
#  failed_attempts             :integer          default(0), not null
#  force_password_reset        :boolean          default(FALSE), not null
#  invitation_limit            :integer
#  invitations_count           :integer          default(0)
#  last_sign_in_at             :datetime
#  last_sign_in_ip             :string
#  locked_at                   :datetime
#  remember_created_at         :datetime
#  reset_password_sent_at      :datetime
#  reset_password_token        :string
#  sign_in_count               :integer          default(0), not null
#  slug                        :string           not null
#  table_preferences           :jsonb
#  time_zone                   :string           default("America/Los_Angeles")
#  two_factor_grace_started_at :datetime
#  unconfirmed_email           :string
#  unlock_token                :string
#  user_preferences            :jsonb
#  created_at                  :datetime         not null
#  updated_at                  :datetime         not null
#
# Indexes
#
#  index_users_on_confirmation_token    (confirmation_token) UNIQUE
#  index_users_on_email                 (email) UNIQUE
#  index_users_on_reset_password_token  (reset_password_token) UNIQUE
#  index_users_on_slug                  (slug) UNIQUE
#  index_users_on_table_preferences     (table_preferences) USING gin
#  index_users_on_unlock_token          (unlock_token) UNIQUE
#  index_users_on_user_preferences      (user_preferences) USING gin
#
require "tzinfo"

class User < ApplicationRecord
  extend FriendlyId

  friendly_id :email, use: [:slugged, :history]

  include PgSearchable

  pg_search_config(against: [:email], enable_multisearch: true)

  resourcify
  rolify

  self.paper_trail_options = paper_trail_options.deep_dup
  paper_trail_options[:ignore] = [
    :reset_password_token,
    :remember_created_at,
    :sign_in_count,
    :last_sign_in_at,
    :last_sign_in_ip,
    :current_sign_in_at,
    :current_sign_in_ip,
    :confirmation_token,
    :confirmed_at,
    :confirmation_sent_at,
    :unconfirmed_email,
    :unlock_token,
    :encrypted_password,
    :failed_attempts,
    :locked_at,
  ]

  # Include default devise modules. Others available are:
  #  and :omniauthable
  devise :database_authenticatable, :invitable, :confirmable, :lockable, :timeoutable, :trackable, :recoverable, :rememberable, :validatable,
    create_resource_on_invitation: true

  store_accessor :user_preferences, :dark_mode, :dyslexia_font, :clients_caseload_only

  has_one :person, dependent: :nullify
  has_many :user_sessions, dependent: :destroy
  has_many :authentication_events, dependent: :destroy
  has_many :webauthn_credentials, dependent: :destroy
  has_one :totp_credential, dependent: :destroy
  has_many :two_factor_recovery_codes, dependent: :destroy
  has_many :magic_link_tokens, dependent: :destroy
  has_many :notification_preferences, dependent: :delete_all

  validates :time_zone, inclusion: { in: TZInfo::Timezone.all_data_zone_identifiers }
  password_complexity_regex = /\A(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-.]).{8,70}\z/
  validates :password, format: { with: password_complexity_regex }, on: [:create, :update], confirmation: true, if: :password_required?

  def two_factor_enrolled?
    Auth::TwoFactor.enrolled?(self)
  end

  def must_enroll_two_factor?
    Auth::TwoFactor.must_enroll?(self)
  end

  def two_factor_locked_out?
    Auth::TwoFactor.locked_out?(self)
  end

  def active_for_authentication?
    super && !two_factor_locked_out?
  end

  def inactive_message
    two_factor_locked_out? ? :two_factor_locked_out : super
  end

  validates :email, presence: true, uniqueness: true
  validates :email, length: { maximum: 255 }
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }

  default_scope { includes(:roles) }
  scope :includes_associated, -> { includes([:person]) }

  # Rows page for pagination
  def limit(model)
    self.table_preferences&.[](model.to_s)&.[]("limit")
  end

  before_save :coerce_json
  after_save :synchronize_email_with_contact

  def active?
    active
  end

  def admin?
    has_cached_role?(:admin)
  end

  private

  def coerce_json
    self.dark_mode = ActiveModel::Type::Boolean.new.cast(self.dark_mode) if self.dark_mode
    self.dyslexia_font = ActiveModel::Type::Boolean.new.cast(self.dyslexia_font) if self.dyslexia_font
    return unless user_preferences&.key?("clients_caseload_only")

    self.clients_caseload_only = ActiveModel::Type::Boolean.new.cast(self.clients_caseload_only)
  end

  def synchronize_email_with_contact
    return unless person.present? &&
      person.contact.present? &&
      saved_change_to_email?

    person.contact.ensure_email!(email)
  end
end
