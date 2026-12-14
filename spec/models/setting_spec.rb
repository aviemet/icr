# == Schema Information
#
# Table name: settings
#
#  id         :bigint           not null, primary key
#  value      :text
#  var        :string           not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_settings_on_var  (var) UNIQUE
#
require "rails_helper"

RSpec.describe Setting, type: :model do
  describe "fields" do
    describe "company_name" do
      it "has default value" do
        expect(described_class.company_name).to eq(Setting::DEFAULT_SETTINGS[:company_name])
      end

      it "requires presence" do
        expect { described_class.company_name = nil }
          .to raise_error(ActiveRecord::RecordInvalid)
      end
    end

    describe "default_language" do
      it "has default value" do
        expect(described_class.default_language).to eq(Setting::DEFAULT_SETTINGS[:default_language])
      end

      it "requires presence" do
        expect { described_class.default_language = nil }
          .to raise_error(ActiveRecord::RecordInvalid)
      end
    end

    describe "default_currency" do
      it "has default value" do
        expect(described_class.default_currency).to eq(Setting::DEFAULT_SETTINGS[:default_currency])
      end

      it "requires presence" do
        expect { described_class.default_currency = nil }
          .to raise_error(ActiveRecord::RecordInvalid)
      end
    end

    describe "default_timezone" do
      it "has default value" do
        expect(described_class.default_timezone).to eq(Setting::DEFAULT_SETTINGS[:default_timezone])
      end

      it "requires presence" do
        expect { described_class.default_timezone = nil }
          .to raise_error(ActiveRecord::RecordInvalid)
      end
    end

    describe "payroll_period_type" do
      it "has default value" do
        expect(described_class.payroll_period_type).to eq(Setting::DEFAULT_SETTINGS[:payroll_period_type])
      end

      it "requires presence" do
        expect { described_class.payroll_period_type = nil }
          .to raise_error(ActiveRecord::RecordInvalid)
      end

      it "only allows valid pay period types" do
        Setting::PAY_PERIOD_TYPES.each_value do |valid_type|
          expect { described_class.payroll_period_type = valid_type }.not_to raise_error
        end

        expect { described_class.payroll_period_type = "invalid_type" }
          .to raise_error(ActiveRecord::RecordInvalid)
      end
    end

    describe "ihss_co_employer" do
      it "has default value" do
        expect(described_class.ihss_co_employer).to be(true)
        expect(Setting::DEFAULT_SETTINGS[:ihss_co_employer]).to be(true)
      end
    end

    Setting::SPECIAL_EVENT_ADORNMENT_KEYS.each do |key|
      describe key.to_s do
        it "defaults to the configured value" do
          expect(described_class.public_send(key)).to eq(Setting::DEFAULT_SETTINGS[key])
        end

        it "accepts a hex color" do
          expect { described_class.public_send("#{key}=", "#abc") }.not_to raise_error
          expect(described_class.public_send(key)).to eq("#abc")
        end

        it "stores a blank value as the cleared adornment" do
          described_class.public_send("#{key}=", "#abc")
          described_class.public_send("#{key}=", "")

          expect(described_class.public_send(key)).to eq("")
        end

        it "rejects a value that is not a hex color" do
          expect { described_class.public_send("#{key}=", "teal") }.to raise_error(ActiveRecord::RecordInvalid)
        end
      end
    end

    describe "show_open_shifts" do
      it "has default value" do
        expect(described_class.show_open_shifts).to be(true)
      end
    end

    it "keeps the legacy accent colors as the default left borders" do
      expect(described_class.open_shift_border_left_color).to match(/\A#\h{6}\z/)
      expect(described_class.non_shift_event_border_left_color).to match(/\A#\h{6}\z/)
      expect(described_class.open_shift_bar_left_color).to eq("")
      expect(described_class.non_shift_event_bar_right_color).to eq("")
    end

    describe "shift_title_format" do
      it "has default value" do
        expect(described_class.shift_title_format).to eq(Setting::DEFAULT_SETTINGS[:shift_title_format])
      end

      context "with valid formats" do
        [
          "{start:h:mma} - {end:h:mma}: {full_name}",
          "Shift for {first_name}",
          "{last_name} - {start:MM/DD/YYYY HH:mm}",
          "Regular text without variables",
          "{start:YYYY}-{end:MM}-{start:DD} {first_name} {last_initial}",
          "[b]{start:h:mma}[/b] [i]{full_name}[/i] [u]{last_initial}[/u]"
        ].each do |valid_format|
          it "accepts '#{valid_format}'" do
            expect { described_class.shift_title_format = valid_format }.not_to raise_error
          end
        end
      end

      context "with invalid formats" do
        [
          "{invalid_var}",
          "{full_name} - {invalid_date}",
          "Unclosed brace {full_name",
          "Extra closing brace full_name}",
          "{{nested_braces}}",
          "{unknown_variable}",
          "{full_name} - {YYYY-MM-DD}",
          "{last_name} - {MM/DD/YYYY HH:mm}",
          "{YYYY}-{MM}-{DD} {first_name}"
        ].each do |invalid_format|
          it "rejects '#{invalid_format}'" do
            expect { described_class.shift_title_format = invalid_format }
              .to raise_error(ActiveRecord::RecordInvalid)
          end
        end
      end
    end

    describe "sir_title_format" do
      it "has default value" do
        expect(described_class.sir_title_format).to eq(Setting::DEFAULT_SETTINGS[:sir_title_format])
      end

      context "with valid formats" do
        [
          "SIR - {client_name} - {incident_date:MMMM D, YYYY} - {regional_center}",
          "{last_name} SIR {incident_date:YYYY-MM-DD}",
          "{first_initial}{last_initial} {incident_time:h:mm A}",
          "Regular text without variables",
          "{client_uci} {report_date}"
        ].each do |valid_format|
          it "accepts '#{valid_format}'" do
            expect { described_class.sir_title_format = valid_format }.not_to raise_error
          end
        end
      end

      context "with invalid formats" do
        [
          "{invalid_var}",
          "{client_name} - {invalid_date}",
          "Unclosed brace {client_name",
          "Extra closing brace client_name}",
          "{{nested_braces}}",
          "{unknown_variable}",
          "{full_name}",
          "{incident_date:MMMM D, YYYY"
        ].each do |invalid_format|
          it "rejects '#{invalid_format}'" do
            expect { described_class.sir_title_format = invalid_format }
              .to raise_error(ActiveRecord::RecordInvalid)
          end
        end
      end
    end
  end

end
