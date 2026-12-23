%i[compliance_forms medication_administration vendors].each do |feature_key|
  Flipper.add(feature_key)
end

Rails.logger.info "[seeds] feature flags"
