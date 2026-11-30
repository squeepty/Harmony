//
//  tuning.h
//

#import <Foundation/NSArray.h>
#import <Foundation/NSString.h>

@interface tuning : NSObject {
	NSString *name;
	NSString *description;
	NSArray  *notes;
}

-(tuning*) init: (NSString*) inName andDescription: (NSString*) inDescription andNotes: (NSArray*) inNotes;
@property (assign) NSString* name;
@property (assign) NSString* description;
@property (assign) NSArray* notes;

@end
