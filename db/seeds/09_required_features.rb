%i[compliance_forms vendors].each do |feature_key|
  Flipper.add(feature_key)
end

%i[evv_clock medication_administration].each do |feature_key|
  next if Flipper.exist?(feature_key)

  Flipper.add(feature_key)
  Flipper.enable(feature_key)
end

Rails.logger.info "[seeds] feature flags"
