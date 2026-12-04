# frozen_string_literal: true

module Reports
  module Resources
    class IppReviewDue < ClientsBase
      def self.key
        "ipp_review_due"
      end

      def self.filters
        {
          "within_days" => { label: "Due within days", type: :integer, default: 60, min: 1 },
          "include_overdue" => { label: "Include overdue", type: :boolean, default: true },
        }
      end

      def self.columns
        {
          "client_name" => { label: "Client", extractor: ->(client) { client.name } },
          "client_number" => { label: "Client Number", extractor: ->(client) { client.number } },
          "referral" => { label: "Regional Center", extractor: ->(client) { client.referral_label } },
          "current_manager" => { label: "Manager", extractor: ->(client) { client.current_manager&.name } },
          "ipp_starts_on" => { label: "IPP Start", type: :date, extractor: ->(client) { client.ipp_starts_on } },
          "ipp_ends_on" => { label: "IPP End", type: :date, extractor: ->(client) { client.ipp_ends_on } },
          "ipp_review_on" => { label: "IPP Review", type: :date, extractor: ->(client) { client.ipp_review_on } },
          "days_until_review" => {
            label: "Days Until Review",
            type: :number,
            extractor: ->(client) { (client.ipp_review_on - Date.current).to_i },
          },
          "status" => { label: "Status", extractor: ->(client) { review_status(client.ipp_review_on) } },
        }
      end

      def self.review_status(review_on)
        return "Overdue" if review_on < Date.current
        return "Due soon" if review_on <= Date.current + 30.days

        "Scheduled"
      end

      def self.policy_scope(user)
        active_clients(user).where.not(ipp_review_on: nil).includes(:person, :regional_center, current_manager: :person)
      end

      def self.apply_filters(relation, filters)
        end_date = Date.current + filters.fetch("within_days").days
        window = filters.fetch("include_overdue") ? ..end_date : Date.current..end_date
        relation.where(ipp_review_on: window).order(:ipp_review_on)
      end
    end
  end
end
