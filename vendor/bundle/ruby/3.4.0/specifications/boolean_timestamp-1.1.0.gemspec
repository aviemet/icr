# -*- encoding: utf-8 -*-
# stub: boolean_timestamp 1.1.0 ruby lib

Gem::Specification.new do |s|
  s.name = "boolean_timestamp".freeze
  s.version = "1.1.0".freeze

  s.required_rubygems_version = Gem::Requirement.new(">= 0".freeze) if s.respond_to? :required_rubygems_version=
  s.metadata = { "bug_tracker_uri" => "https://github.com/molawson/boolean_timestamp/issues", "changelog_uri" => "https://github.com/molawson/boolean_timestamp/blob/main/CHANGELOG.md", "homepage_uri" => "https://github.com/molawson/boolean_timestamp", "source_code_uri" => "https://github.com/molawson/boolean_timestamp" } if s.respond_to? :metadata=
  s.require_paths = ["lib".freeze]
  s.authors = ["Mo Lawson".freeze]
  s.bindir = "exe".freeze
  s.date = "2022-02-25"
  s.description = "True/False fields have a great simplicity about them, and many times\n  they're perfect for the job! But, it's not uncommon end up in a place where you'd really love to\n  keep some degree of simplicity with a little more detail about when the value was changed.\n  Sometimes you'll want to display that information to the user and other times you'll keep it for\n  auditing or debugging purposes. Either way, boolean_timestamp makes the job easy from the\n  beginning and adds very little code to your app.".freeze
  s.email = ["moklawson@gmail.com".freeze]
  s.homepage = "https://github.com/molawson/boolean_timestamp".freeze
  s.licenses = ["MIT".freeze]
  s.required_ruby_version = Gem::Requirement.new(">= 2.5.0".freeze)
  s.rubygems_version = "3.2.22".freeze
  s.summary = "The precision of a timestamp column with the API of a boolean column".freeze

  s.installed_by_version = "3.6.9".freeze

  s.specification_version = 4

  s.add_runtime_dependency(%q<activerecord>.freeze, [">= 5.2.0".freeze])
end
