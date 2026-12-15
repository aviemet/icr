class People::RosterSerializer < People::OptionsSerializer
  type :boolean, optional: false
  def login_enabled # rubocop:disable Naming/PredicateMethod
    @object.login_enabled?
  end

  type :boolean, optional: false
  def invitation_pending # rubocop:disable Naming/PredicateMethod
    @object.invitation_pending?
  end
end
