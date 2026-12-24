# frozen_string_literal: true

module Requirement
  class ClientAttendantCandidates
    def self.call(client:, employees:)
      new(client: client, employees: employees).call
    end

    def initialize(client:, employees:)
      @client = client
      @employees = Array(employees)
    end

    def call
      requirements = load_requirements
      required_trainings = load_required_trainings
      facets = build_facets(requirements, required_trainings).merge(matching_tags: matching_tag_facets)
      completed_training_ids_by_employee = completed_training_ids_by_employee_id
      valid_credential_types_by_employee = valid_credential_types_by_employee_id
      matching_tag_ids_by_employee = matching_tag_ids_by_employee_id
      facet_training_ids = facets[:trainings].pluck(:id)
      facet_credential_types = facets[:credentials].pluck(:type)
      facet_matching_tag_ids = facets[:matching_tags].pluck(:id)

      {
        facets: facets,
        employees: @employees.map { |employee|
          row = build_employee_row(
            employee,
            requirements,
            facet_training_ids,
            facet_credential_types,
            completed_training_ids_by_employee,
            valid_credential_types_by_employee,
          )
          employee_tag_ids = matching_tag_ids_by_employee[employee.id.to_s]
          row.merge(
            met_matching_tag_ids: facet_matching_tag_ids.select { |tag_id| employee_tag_ids.include?(tag_id) },
          )
        },
      }
    end

    private

    def load_requirements
      ::Requirement::Requirement
        .for_client_schedule_gate(nil, @client)
        .includes_associated
        .order(:name)
        .to_a
    end

    def load_required_trainings
      @client.clients_trainings
        .where(required: true)
        .includes(:training)
        .filter_map(&:training)
        .uniq(&:id)
        .sort_by { |training| training.name.to_s }
    end

    def build_facets(requirements, required_trainings)
      training_facets = {}
      credential_facets = {}

      requirements.each do |requirement|
        requirement.requirement_items.each do |item|
          if item.credential?
            credential_facets[item.credential_type.to_s] ||= {
              type: item.credential_type.to_s,
              name: item.display_name,
            }
          elsif item.fulfillable_id.present?
            training_facets[item.fulfillable_id.to_s] ||= {
              id: item.fulfillable_id.to_s,
              name: item.display_name,
              required: false,
            }
          end
        end
      end

      required_trainings.each do |training|
        training_id = training.id.to_s
        training_facets[training_id] ||= {
          id: training_id,
          name: training.name,
          required: true,
        }
        training_facets[training_id][:required] = true
      end

      {
        requirements: requirements.map { |requirement|
          { id: requirement.id.to_s, name: requirement.name }
        },
        trainings: training_facets.values.sort_by { |facet| facet[:name].to_s },
        credentials: credential_facets.values.sort_by { |facet| facet[:name].to_s },
      }
    end

    def matching_tag_facets
      @client.matching_tags
        .sort_by { |tag| [tag.position, tag.name.to_s] }
        .map { |tag| { id: tag.id.to_s, name: tag.name } }
    end

    def matching_tag_ids_by_employee_id
      return Hash.new { |hash, key| hash[key] = Set.new } if @employees.empty?

      Employee::MatchingTagging
        .where(employee_id: @employees.map(&:id))
        .pluck(:employee_id, :matching_tag_id)
        .each_with_object(Hash.new { |hash, key| hash[key] = Set.new }) do |(employee_id, tag_id), hash|
          hash[employee_id.to_s] << tag_id.to_s
        end
    end

    def completed_training_ids_by_employee_id
      return {} if @employees.empty?

      Employee::EmployeesTraining
        .where(employee_id: @employees.map(&:id))
        .where.not(completed_at: nil)
        .pluck(:employee_id, :training_id)
        .each_with_object(Hash.new { |hash, key| hash[key] = Set.new }) do |(employee_id, training_id), hash|
          hash[employee_id.to_s] << training_id.to_s
        end
    end

    def valid_credential_types_by_employee_id
      return {} if @employees.empty?

      Employee::Credential
        .where(employee_id: @employees.map(&:id))
        .to_a
        .reject(&:expired?)
        .each_with_object(Hash.new { |hash, key| hash[key] = Set.new }) do |credential, hash|
          hash[credential.employee_id.to_s] << credential.credential_type.to_s
        end
    end

    def build_employee_row(
      employee,
      requirements,
      facet_training_ids,
      facet_credential_types,
      completed_training_ids_by_employee,
      valid_credential_types_by_employee
    )
      employee_key = employee.id.to_s
      completed_training_ids = completed_training_ids_by_employee[employee_key]
      valid_credential_types = valid_credential_types_by_employee[employee_key]
      fulfillment = FulfillmentForEmployee.call(
        employee,
        requirements: requirements,
        completed_training_ids: completed_training_ids,
        valid_credential_types: valid_credential_types,
      )

      {
        id: employee_key,
        name: employee.name,
        met_requirement_ids: fulfillment.requirements
          .select { |entry| entry.status == "met" }
          .map { |entry| entry.requirement_id.to_s },
        met_training_ids: facet_training_ids.select { |training_id| completed_training_ids.include?(training_id) },
        met_credential_types: facet_credential_types.select { |credential_type|
          valid_credential_types.include?(credential_type)
        },
        unmet_names: fulfillment.unmet.map(&:name),
      }
    end
  end
end
