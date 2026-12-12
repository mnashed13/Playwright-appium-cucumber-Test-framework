@notes
Feature: Cross-platform Notes App functionality
  As a mobile user on iOS and Android
  I want to create, view, and delete notes
  So that I can manage my notes reliably across platforms

  Background:
    Given the Notes app is launched and ready

  @smoke
  Scenario: Create and view a note
    When I create a note titled "Shopping List" with body "Milk, Eggs, Bread"
    Then the note "Shopping List" should be present in the notes list
    When I open the note titled "Shopping List"
    Then the note content should include "Milk, Eggs, Bread"

  Scenario: Delete an existing note
    When I create a note titled "Temporary Note" with body "Delete me soon"
    And I delete the note titled "Temporary Note"
    Then the note "Temporary Note" should not be present in the notes list
