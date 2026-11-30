//
//  key.h
//

#import <Foundation/NSArray.h>
#import <Foundation/NSString.h>

@interface key : NSObject {
	NSString *name;

}
-(key*) init: (NSString*) inName;

@property (assign) NSString* name;

@end

