# frozen_string_literal: true

class People::SetAdministrator
  Result = Struct.new(:person, :errors, keyword_init: true) do
    def success?
      errors.blank?
    end
  end

  def self.call(**)
    new(**).call
  end

  def initialize(person:, actor:, administrator:)
    @person = person
    @actor = actor
    @administrator = administrator
  end

  def call
    problem = validation_problem
    return failure([problem]) if problem

    if administrator
      user.add_role(:admin)
    else
      user.remove_role(:admin)
    end
    Rails.cache.delete("user_permissions/#{user.id}")

    Result.new(person: person, errors: [])
  end

  private

  attr_reader :person, :actor, :administrator

  def user
    person.user
  end

  def validation_problem
    return "Only an employee can be an administrator" if person.employee.blank?
    return "This person has no login account" if user.blank?
    return "You cannot remove your own administrator access" if !administrator && user == actor

    nil
  end

  def failure(messages)
    Result.new(person: person, errors: Array(messages))
  end
end
